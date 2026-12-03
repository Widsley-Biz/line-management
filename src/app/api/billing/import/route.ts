import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  tenants,
  mobileUsages,
  mobileUsageDetails,
  mobileBillingItems,
  mobileImportUnmatched,
  mobileLines,
} from "@/lib/db/schema";
import { eq, sql, and, or, inArray } from "drizzle-orm";
import { randomUUID } from "crypto";
import { logActivity } from "@/lib/audit";
import { decodeCsvBuffer } from "@/lib/csv";
import { runInTransaction } from "@/lib/db/tx";
import { gunzipIfNeeded } from "@/lib/gzip";
import { parseSoftBankMetaRows } from "@/lib/concierge/diff";
import { ingestObservedLines, type IngestSummary } from "@/lib/concierge/ingest";
import { createRun, finishRun, markRunning } from "@/lib/concierge/runs";
import { notify } from "@/lib/notify";
import { DIFF_TYPE_LABELS } from "@/lib/concierge/labels";
import { requireRole } from "@/lib/api-auth";
import { phoneMatchKey } from "@/lib/phone";

interface ImportResult {
  success: number;
  unmatched: string[];
  errors: string[];
}

type SoftBankResult = ImportResult & {
  preview?: {
    billingItems: string[];
    unknownItems: string[];
    /** 未登録項目ごとの、このファイル内での金額と件数（判断材料として画面に出す） */
    unknownItemDetails?: {
      itemName: string;
      count: number;
      total: number;
      positive: number;
      negative: number;
    }[];
  };
};

function parseCsvLine(line: string): string[] {
  const cols: string[] = [];
  let inQuote = false;
  let current = "";
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuote = !inQuote;
    } else if (ch === "," && !inQuote) {
      cols.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  cols.push(current);
  return cols;
}

// ── SoftBank インポート（Excel / CSV 自動判別）──────────────────────────────
async function importSoftBank(
  buffer: ArrayBuffer,
  yearMonth: string,
  isCSV: boolean,
  options: { previewOnly?: boolean } = {}
): Promise<SoftBankResult> {
  const { previewOnly = false } = options;

  // DB から課金項目マスタを全件取得（項目名をキーに）
  const dbItems = await db.select().from(mobileBillingItems);

  // マスタ登録済み項目名（未登録判定用）
  const knownNames = new Set<string>(dbItems.map((i) => i.itemName));

  type ItemEntry = { isBillable: boolean };
  const itemMap = new Map<string, ItemEntry>(
    dbItems.map((i) => [i.itemName, { isBillable: i.isBillable }])
  );

  // 氏名 → 取引先マッピング（回線マスタ不要）
  const allTenants = await db
    .select({ id: tenants.id, companyName: tenants.companyName })
    .from(tenants);
  const nameToTenant = new Map<string, string>(
    allTenants.map((t) => [t.companyName.trim(), t.id])
  );

  // 電話番号 → 取引先（回線マスタの契約中の回線）。氏名より優先する。
  // 番号変更で氏名が空になった回線や、別の会社から回した端末で氏名が前の会社のまま
  // の回線を、コンシェルを直さなくても正しい取引先に入れるため。
  const masterLines = await db
    .select({ phoneNumber: mobileLines.phoneNumber, tenantId: mobileLines.tenantId })
    .from(mobileLines)
    .where(eq(mobileLines.status, "契約中"));
  const phoneToTenant = new Map<string, string>(
    masterLines.map((l) => [phoneMatchKey(l.phoneNumber), l.tenantId])
  );

  // ヘッダ行・データ行をバッファ
  let headerRow: (string | number | null | undefined)[] = [];
  const dataRows: (string | number | null | undefined)[][] = [];

  if (isCSV) {
    // SoftBankのCSV出力はShift-JIS(CP932)の場合があるため文字コードを自動判定する
    // （UTF-8決め打ちだと日本語ヘッダが文字化けし、氏名列の検出が部署名列にずれる）
    const text = decodeCsvBuffer(buffer);
    const lines = text.split("\n").filter((l) => l.trim());
    if (lines.length > 0) {
      headerRow = [null, ...parseCsvLine(lines[0])];
    }
    // ヘッダ以降は全行を対象にする。税区分行や小計行は氏名・電話番号が
    // 空のため後段の行処理でスキップされる（税区分行の有無に依存しない）
    for (const line of lines.slice(1)) {
      dataRows.push([null, ...parseCsvLine(line)]);
    }
  } else {
    const ExcelJS = (await import("exceljs")).default;
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);
    const ws = workbook.getWorksheet("ご利用分析サービス");
    if (!ws) return { success: 0, unmatched: [], errors: ["シートが見つかりません"] };
    ws.eachRow((row, rowNumber) => {
      if (rowNumber === 2) {
        headerRow = row.values as (string | number | null | undefined)[];
      }
      if (rowNumber <= 2) return;
      dataRows.push(row.values as (string | number | null | undefined)[]);
    });
  }

  // 課金項目らしい列かどうかを判定するキーワード（メタデータ列を除外するため）
  const BILLING_HEADER_KEYWORDS = [
    "基本料", "通話料", "通信料", "月額料", "手数料", "情報料",
    "定額料", "使用料", "代行分", "調整金", "利用料", "その他　",
    // ヘッダー名は .trim() 済みで先頭の全角スペースが落ちるため、
    // 「　無料」「　割引」と書くと一致しない（BUG-09）。空白なしで持つ。
    "無料", "割引",
  ];
  const isBillingHeader = (h: string) =>
    BILLING_HEADER_KEYWORDS.some((kw) => h.includes(kw));

  // ヘッダ行から「列インデックス → 項目名」マップを構築
  // - マスタ登録済み → colNameMap に追加（集計対象）
  // - 未登録かつ課金項目らしい → unknownItems に追加（要分類）
  // - 未登録かつ非課金項目（ICCID, 氏名 etc.）→ 無視
  const colNameMap = new Map<number, string>(); // colIdx → itemName
  const unknownItems: string[] = [];
  for (let i = 4; i < headerRow.length; i++) {
    const h = String(headerRow[i] ?? "").trim();
    if (!h) continue;
    if (itemMap.has(h)) {
      colNameMap.set(i, h);
    } else if (!knownNames.has(h) && isBillingHeader(h)) {
      unknownItems.push(h);
    }
    // それ以外（ICCID・機種契約番号・氏名・料金プラン名称 等）は無視
  }

  // ヘッダ行から氏名・電話番号の列インデックスを動的検出
  let nameColIdx = 2; // デフォルト col B
  let phoneColIdx = 3; // デフォルト col C
  const nameKeywords = ["氏名", "利用者", "契約者", "お名前", "ご利用者", "名前"];
  const phoneKeywords = ["電話番号", "電話", "TEL", "tel", "携帯番号"];
  // 課金項目の開始列より手前のみ走査（「通話料　国際電話」等の課金項目名が
  // キーワードに誤一致して電話番号列と判定されるのを防ぐ）
  const billingStartIdx =
    colNameMap.size > 0 ? Math.min(...colNameMap.keys()) : 13;
  for (let i = 1; i < Math.min(13, billingStartIdx); i++) {
    const h = String(headerRow[i] ?? "").trim();
    if (h && nameKeywords.some((k) => h.includes(k))) nameColIdx = i;
    if (h && phoneKeywords.some((k) => h.includes(k))) phoneColIdx = i;
  }

  // 最初の実データ行（税区分行・小計行を除く）。未登録列の数値検出に使用
  const firstDataRow =
    dataRows.find((values) => {
      const n = String(values[nameColIdx] ?? "").trim();
      const p = String(values[phoneColIdx] ?? "").trim();
      return Boolean(n || p);
    }) ?? [];

  // プレビューモード：完全一致した課金項目と未登録項目を返すだけ（DB書込なし）
  if (previewOnly) {
    // isBillingHeader では検出できない未登録列（割引列・氏名型の個人別集計列等）を
    // 最初のデータ行の数値有無で補完検出する。
    // メタデータ列（ICCID 等）の誤検出を避けるため、既知課金列の最小インデックス以降のみ走査する。
    if (firstDataRow.length > 0 && colNameMap.size > 0) {
      const minBillingIdx = Math.min(...colNameMap.keys());
      for (let i = minBillingIdx; i < headerRow.length; i++) {
        const h = String(headerRow[i] ?? "").trim();
        if (!h || knownNames.has(h) || colNameMap.has(i) || unknownItems.includes(h)) continue;
        const raw = firstDataRow[i];
        const val = typeof raw === "number" ? raw : parseFloat(String(raw ?? "")) || 0;
        if (val !== 0) unknownItems.push(h);
      }
    }

    const billingItems: string[] = [];
    for (const [, itemName] of colNameMap) {
      if (itemMap.get(itemName)?.isBillable) billingItems.push(itemName);
    }

    // 未登録項目ごとに、このファイル内での金額と件数を集計する。
    // 「課金」を選ぶと請求額がいくら動くのかを見てから判断できるようにするため。
    // 例: 「割引　端末貸出出精割引」は -3,069,000円 で、誤って課金にすると事故になる。
    const uniqueUnknown = [...new Set(unknownItems)];
    const colsOf = (name: string) => {
      const idxs: number[] = [];
      for (let i = 0; i < headerRow.length; i++) {
        if (String(headerRow[i] ?? "").trim() === name) idxs.push(i);
      }
      return idxs;
    };
    // 税区分行・小計行を除いた実データ行だけを数える
    const realRows = dataRows.filter((values) => {
      const n = String(values[nameColIdx] ?? "").trim();
      const ph = String(values[phoneColIdx] ?? "").trim();
      return Boolean(n || ph);
    });

    const unknownItemDetails = uniqueUnknown.map((name) => {
      let total = 0;
      let positive = 0;
      let negative = 0;
      let count = 0;
      for (const idx of colsOf(name)) {
        for (const values of realRows) {
          const raw = values[idx];
          const val = typeof raw === "number" ? raw : parseFloat(String(raw ?? "")) || 0;
          if (val === 0) continue;
          count++;
          total += val;
          if (val > 0) positive += val;
          else negative += val;
        }
      }
      return { itemName: name, count, total, positive, negative };
    });

    return {
      success: 0,
      unmatched: [],
      errors: [],
      preview: {
        billingItems: [...new Set(billingItems)],
        unknownItems: uniqueUnknown,
        unknownItemDetails,
      },
    };
  }

  // マスタ未登録項目がある場合はインポートを中止（マスタ登録後に再実行してもらう）
  if (unknownItems.length > 0) {
    const uniqueUnknown = [...new Set(unknownItems)];
    const errorMsg = `マスタ未登録の項目があるためインポートを中止しました。課金項目マスタで登録してから再実行してください: ${uniqueUnknown.join("、")}`;
    await logActivity({
      actionType: "import",
      message: `SoftBank ${isCSV ? "CSV" : "Excel"}インポート中止: マスタ未登録項目${uniqueUnknown.length}件`,
      afterJson: { unknownItems: uniqueUnknown, yearMonth },
    });
    return {
      success: 0,
      unmatched: [],
      errors: [errorMsg],
    };
  }

  // 回線メタデータ（電話番号 / ICCID / 製造番号（IMEI）/ 氏名 / 部署 / 料金プラン）を拾う。
  // これらは課金項目ではないため集計からは除外されるが、回線マスタの元データになる。
  // ※ 請求ファイルは「その請求月の断面」であり全回線の一覧ではない。
  //    そのため detectRemovals は false（CSVに無い＝解約、とは言えない）。
  //
  // ここで例外が出ても請求の取込は必ず完走させる。回線情報はあくまで副次的な収集で、
  // 請求金額の集計を巻き添えにしてはいけない。
  let meta: ReturnType<typeof parseSoftBankMetaRows> = { lines: [], warnings: [] };
  let metaParseError: string | null = null;
  try {
    meta = parseSoftBankMetaRows(headerRow, dataRows, billingStartIdx);
  } catch (e) {
    metaParseError = e instanceof Error ? e.message : "不明なエラー";
    console.error("concierge meta parse error:", e);
  }

  // データ行を処理
  const tenantOverage = new Map<string, number>();
  const tenantLines = new Map<string, Set<string>>();
  const detailMap = new Map<string, Map<string, Array<{ itemName: string; amount: number }>>>();

  // 未照合: キー → { rawName, phoneNumber, overageTotal, items }
  // 氏名がある行は氏名ごとに1件。氏名が空の行は電話番号ごとに1件にする
  // （氏名で束ねると、氏名なしの回線が全部1件にまとまり取引先を回線ごとに割り当てられない）
  type UnmatchedEntry = { rawName: string; phoneNumber: string; overageTotal: number; items: Record<string, number> };
  const unmatchedMap = new Map<string, UnmatchedEntry>();
  const unmatchedKey = (rawName: string, rawPhone: string) =>
    rawName ? `name:${rawName}` : `phone:${rawPhone}`;
  /** 今回のファイルにある氏名なし回線の電話番号（金額0・回線マスタで決まった回線も含む。再取込時の入れ替え判定用） */
  const blankNamePhones = new Set<string>();

  for (const values of dataRows) {
    const rawName = String(values[nameColIdx] ?? "").trim();
    const rawPhone = String(values[phoneColIdx] ?? "").trim();
    if (!rawName && !rawPhone) continue;

    // 回線マスタで取引先が決まった氏名なし回線も記録する。以前の取込で未照合に
    // 残っている同じ番号の pending を消さないと、未照合と請求の両方に載ってしまう
    if (!rawName) blankNamePhones.add(rawPhone);
    const tenantId =
      (rawPhone ? phoneToTenant.get(phoneMatchKey(rawPhone)) : undefined) ??
      nameToTenant.get(rawName);
    if (!tenantId) {
      // 未照合行を集計
      const key = unmatchedKey(rawName, rawPhone);
      if (!unmatchedMap.has(key)) {
        unmatchedMap.set(key, { rawName, phoneNumber: rawPhone, overageTotal: 0, items: {} });
      }
      const entry = unmatchedMap.get(key)!;
      for (const [colIdx, itemName] of colNameMap) {
        const raw = values[colIdx];
        const val = typeof raw === "number" ? raw : parseFloat(String(raw ?? "")) || 0;
        // マイナス金額（ご返金・調整）は超過金額から差し引くため対象に含める
        if (val === 0) continue;
        const dbItem = itemMap.get(itemName);
        if (dbItem?.isBillable) {
          entry.overageTotal += val;
          entry.items[itemName] = (entry.items[itemName] ?? 0) + val;
        }
      }
      continue;
    }

    if (!tenantLines.has(tenantId)) tenantLines.set(tenantId, new Set());
    tenantLines.get(tenantId)!.add(rawPhone || rawName); // 回線識別子

    let overageSum = 0;
    for (const [colIdx, itemName] of colNameMap) {
      const raw = values[colIdx];
      const val = typeof raw === "number" ? raw : parseFloat(String(raw ?? "")) || 0;
      // マイナス金額（ご返金・調整）は超過金額から差し引くため対象に含める
      if (val === 0) continue;

      // colNameMap はマスタと完全一致した列のみ
      if (itemMap.get(itemName)?.isBillable) {
        overageSum += val;
        if (!detailMap.has(tenantId)) detailMap.set(tenantId, new Map());
        const phoneMap = detailMap.get(tenantId)!;
        if (!phoneMap.has(rawPhone)) phoneMap.set(rawPhone, []);
        const items = phoneMap.get(rawPhone)!;
        const existing = items.find((d) => d.itemName === itemName);
        if (existing) {
          existing.amount += val;
        } else {
          items.push({ itemName, amount: val });
        }
      }
    }

    tenantOverage.set(tenantId, (tenantOverage.get(tenantId) ?? 0) + overageSum);
  }

  const now = new Date().toISOString();
  let success = 0;

  // 回線同期の実行履歴。処理を始める前に作る（失敗しても記録が残るように）。
  // ここも try/catch で囲む。マイグレーション未適用などで concierge_sync_runs が
  // 無い状態でも、請求の取込だけは必ず通るようにするため。
  let syncRun: { id: string; callbackToken: string } | null = null;
  try {
    syncRun = await createRun({ runType: "billing_csv", trigger: "import" });
    await markRunning(syncRun.id, "請求ファイルから回線情報を取り込み中");
  } catch (e) {
    console.error("concierge run create error:", e);
  }

  // 以降の書き込みは1トランザクションにまとめる。
  // 個別コミットだとGCSマウント上のDBでは同期が数百回発生しタイムアウトする。
  const ingest = await runInTransaction(async () => {
    let ingestSummary: IngestSummary | null = null;
    let ingestError: string | null = null;
    for (const [tenantId, fileOverage] of tenantOverage.entries()) {
      const fileIdentifiers = tenantLines.get(tenantId) ?? new Set<string>();
      const phoneMap = detailMap.get(tenantId);

      const existing = await db
        .select({ id: mobileUsages.id, totalLines: mobileUsages.totalLines })
        .from(mobileUsages)
        .where(
          and(
            eq(mobileUsages.tenantId, tenantId),
            eq(mobileUsages.yearMonth, yearMonth)
          )
        )
        .then((rows) => rows[0] ?? null);

      let usageId: string;
      let oldPhones: Set<string> | null = null;

      if (existing) {
        usageId = existing.id;
        // 差分マージ: 今回ファイルに含まれる回線（電話番号）の明細だけ入れ替え、
        // 含まれない回線の既存明細は保持する（同一ファイルの再取込は冪等になる）
        const oldDetails = await db
          .select({ phoneNumber: mobileUsageDetails.phoneNumber })
          .from(mobileUsageDetails)
          .where(eq(mobileUsageDetails.mobileUsageId, usageId));
        oldPhones = new Set(oldDetails.map((d) => d.phoneNumber));

        const filePhones = phoneMap ? [...phoneMap.keys()] : [];
        if (filePhones.length > 0) {
          await db
            .delete(mobileUsageDetails)
            .where(
              and(
                eq(mobileUsageDetails.mobileUsageId, usageId),
                inArray(mobileUsageDetails.phoneNumber, filePhones)
              )
            );
        }
      } else {
        usageId = randomUUID();
        await db.insert(mobileUsages).values({
          id: usageId,
          tenantId,
          yearMonth,
          totalLines: fileIdentifiers.size,
          overageTotal: fileOverage,
          sfStatus: fileOverage > 0 ? "未送信" : "超過なし",
          importedAt: now,
          createdAt: now,
          updatedAt: now,
        });
      }

      if (phoneMap) {
        const detailInserts = [];
        for (const [phoneNumber, items] of phoneMap.entries()) {
          for (const { itemName, amount } of items) {
            detailInserts.push({
              id: randomUUID(),
              mobileUsageId: usageId,
              tenantId,
              phoneNumber,
              itemName,
              amount,
              yearMonth,
              createdAt: now,
            });
          }
        }
        if (detailInserts.length > 0) {
          await db.insert(mobileUsageDetails).values(detailInserts);
        }
      }

      if (existing && oldPhones) {
        // マージ後の明細から超過合計を再計算
        const mergedOverage = await db
          .select({
            total: sql<number>`coalesce(sum(${mobileUsageDetails.amount}), 0)`,
          })
          .from(mobileUsageDetails)
          .where(eq(mobileUsageDetails.mobileUsageId, usageId))
          .then((rows) => rows[0]?.total ?? 0);
        // 回線数は既存分＋今回新たに現れた回線を加算
        // （超過ゼロで明細を持たない既存回線は識別できないため近似）
        const addedLines = [...fileIdentifiers].filter(
          (line) => !oldPhones.has(line)
        ).length;
        await db
          .update(mobileUsages)
          .set({
            overageTotal: mergedOverage,
            totalLines: existing.totalLines + addedLines,
            sfStatus: mergedOverage > 0 ? "未送信" : "超過なし",
            importedAt: now,
            updatedAt: now,
          })
          .where(eq(mobileUsages.id, usageId));
      }

      success++;
    }

    // 氏名なしで請求対象の金額もない回線は、割り当てても何も起きないので未照合に出さない
    for (const [key, entry] of unmatchedMap) {
      if (!entry.rawName && Object.keys(entry.items).length === 0) unmatchedMap.delete(key);
    }

    // 未照合行を DB に保存（今回ファイルに現れた氏名・氏名なし回線の pending のみ入れ替え、
    // 他の pending・resolved/ignored は保持する）
    const namedKeys = [...new Set([...unmatchedMap.values()].map((e) => e.rawName).filter(Boolean))];
    const replaceConds = [
      namedKeys.length > 0 ? inArray(mobileImportUnmatched.rawName, namedKeys) : undefined,
      // 氏名なしは電話番号で入れ替える。以前の取込で氏名なしを1件にまとめていた行
      // （電話番号は先頭の回線）もここで消える
      blankNamePhones.size > 0
        ? and(
            eq(mobileImportUnmatched.rawName, ""),
            inArray(mobileImportUnmatched.phoneNumber, [...blankNamePhones])
          )
        : undefined,
    ].filter((c) => c !== undefined);
    if (replaceConds.length > 0) {
      const pendingIds = await db
        .select({ id: mobileImportUnmatched.id })
        .from(mobileImportUnmatched)
        .where(
          and(
            eq(mobileImportUnmatched.yearMonth, yearMonth),
            eq(mobileImportUnmatched.status, "pending"),
            or(...replaceConds)
          )
        );
      if (pendingIds.length > 0) {
        await db
          .delete(mobileImportUnmatched)
          .where(inArray(mobileImportUnmatched.id, pendingIds.map((r) => r.id)));
      }
    }
    // 同じ月で既に割当済み・対象外にした未照合は作り直さない。
    // 作り直すと「未処理」としてもう一度出てきて、再度割り当てると二重計上になる
    const settled = await db
      .select({ rawName: mobileImportUnmatched.rawName, phoneNumber: mobileImportUnmatched.phoneNumber })
      .from(mobileImportUnmatched)
      .where(
        and(
          eq(mobileImportUnmatched.yearMonth, yearMonth),
          inArray(mobileImportUnmatched.status, ["resolved", "ignored"])
        )
      );
    const settledKeys = new Set(settled.map((r) => unmatchedKey(r.rawName, r.phoneNumber ?? "")));
    for (const key of [...unmatchedMap.keys()]) {
      if (settledKeys.has(key)) unmatchedMap.delete(key);
    }
    if (unmatchedMap.size > 0) {
      const unmatchedInserts = Array.from(unmatchedMap.values()).map((entry) => ({
        id: randomUUID(),
        yearMonth,
        rawName: entry.rawName,
        phoneNumber: entry.phoneNumber || null,
        overageTotal: entry.overageTotal,
        itemsJson: JSON.stringify(entry.items),
        status: "pending" as const,
        importedAt: now,
        createdAt: now,
        updatedAt: now,
      }));
      await db.insert(mobileImportUnmatched).values(unmatchedInserts);
    }

    // 回線情報の取り込みは既存トランザクションの「内側」で行う。
    // runInTransaction は入れ子にできない（src/lib/db/tx.ts）ので、
    // ここで新しく開き直さないこと。
    //
    // ここで例外を投げると請求データごとロールバックされてしまうため握りつぶす。
    // 取りこぼしても次回の取込で upsert し直されるので自己修復する。
    try {
      if (!syncRun) throw new Error("同期の実行履歴を作成できませんでした");
      ingestSummary = await ingestObservedLines({
        runId: syncRun.id,
        source: "billing_csv",
        sourceRef: yearMonth,
        // 「いつ時点の観測か」。請求ファイルはその利用月の断面なので月初を使う。
        // 日次のコンシェル取得（現在時刻）が常に新しくなり、古い値で上書きされない。
        observedAt: `${yearMonth}-01T00:00:00.000Z`,
        lines: meta.lines,
        detectRemovals: false,
      });
    } catch (e) {
      ingestError = e instanceof Error ? e.message : "不明なエラー";
      console.error("concierge ingest error:", e);
    }

    return { summary: ingestSummary, error: ingestError };
  });

  const ingestSummary = ingest.summary;
  const ingestError = ingest.error;

  if (syncRun) {
    await finishRun(syncRun.id, {
      status: ingestError || metaParseError ? "failed" : "succeeded",
      linesSeen: ingestSummary?.linesSeen ?? 0,
      diffsCreated: ingestSummary?.diffsCreated ?? 0,
      errorMessage: metaParseError
        ? `回線情報の読み取りに失敗しました: ${metaParseError}`
        : ingestError,
      log: [
        ...meta.warnings.map((message) => ({
          at: now,
          step: "parse",
          level: "warn",
          message,
        })),
        ...(ingestSummary
          ? [
              {
                at: now,
                step: "ingest",
                level: "info",
                message: `取込 ${ingestSummary.linesSeen}回線 / 新規${ingestSummary.mirrorInserted} 更新${ingestSummary.mirrorUpdated} / 差分${ingestSummary.diffsCreated} (${JSON.stringify(ingestSummary.byType)})`,
              },
            ]
          : []),
      ],
    }).catch((e) => console.error("concierge finishRun error:", e));
  }

  if (metaParseError || ingestError) {
    await notify({
      level: "error",
      category: "concierge_sync",
      title: "請求ファイルからの回線情報の取り込みに失敗しました",
      body: `${yearMonth} / ${metaParseError ?? ingestError}\n請求金額の集計は完了しています。`,
      linkUrl: "/mobile/concierge",
      refTable: "concierge_sync_runs",
      refId: syncRun?.id,
    });
  } else if (ingestSummary && ingestSummary.diffsCreated > 0) {
    const detail = Object.entries(ingestSummary.byType)
      .map(([k, v]) => `${DIFF_TYPE_LABELS[k] ?? k} ${v}件`)
      .join(" / ");
    await notify({
      level: "info",
      category: "concierge_diff",
      title: `回線の差分が${ingestSummary.diffsCreated}件みつかりました`,
      body: `${yearMonth}の請求ファイルより（${ingestSummary.linesSeen}回線を確認）\n${detail}`,
      linkUrl: "/mobile/concierge",
      refTable: "concierge_sync_runs",
      refId: syncRun?.id,
    });
  }

  const unmatchedNames = Array.from(unmatchedMap.values()).map(
    (e) => e.rawName || `（氏名なし）${e.phoneNumber}`
  );

  // 検出した列情報をログに記録（デバッグ用）
  const colInfo = {
    nameCol: { idx: nameColIdx, header: String(headerRow[nameColIdx] ?? "") },
    phoneCol: { idx: phoneColIdx, header: String(headerRow[phoneColIdx] ?? "") },
  };

  await logActivity({
    actionType: "import",
    message: `SoftBank ${isCSV ? "CSV" : "Excel"}インポート完了: 成功${success}社、未照合${unmatchedNames.length}件`,
    afterJson: { success, unmatched: unmatchedNames, yearMonth, colInfo },
  });

  return { success, unmatched: unmatchedNames, errors: [], colInfo } as SoftBankResult & { colInfo: typeof colInfo };
}

export async function POST(req: NextRequest) {
  const guard = await requireRole(["admin", "leader"]);
  if (!guard.ok) return guard.response;
  try {
    const formData = await req.formData();
    const yearMonth = formData.get("yearMonth") as string;

    if (!yearMonth || !/^\d{4}-\d{2}$/.test(yearMonth)) {
      return NextResponse.json({ error: "年月の形式が不正です (YYYY-MM)" }, { status: 400 });
    }

    const softBankFile = formData.get("softBank") as File | null;

    const result: Record<string, ImportResult> = {};

    if (softBankFile) {
      // 画面側で圧縮されている場合は展開する（Cloud Runのリクエスト上限32MiB対策）
      const buffer = gunzipIfNeeded(await softBankFile.arrayBuffer());
      const isCSV = softBankFile.name.toLowerCase().endsWith(".csv");
      const previewOnly = formData.get("previewOnly") === "true";
      result.softBank = await importSoftBank(buffer, yearMonth, isCSV, { previewOnly });
    }

    return NextResponse.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "不明なエラー";
    console.error("Import error:", error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}