import "server-only";
import { isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { conciergeLines, deviceReplacementAlerts, mobileLines } from "@/lib/db/schema";
import { notify } from "@/lib/notify";
import { runInTransaction } from "@/lib/db/tx";
import { isFirstBusinessDayOfWeek } from "@/lib/jp-business-day";
import { judgeDeviceAge, REPLACEMENT_YEARS, todayJst, type DeviceAge } from "./device-age";

export type DeviceRow = DeviceAge & {
  phoneKey: string;
  phoneNumber: string;
  contactName: string | null;
  rawLending: string | null;
  /** 貸出日の出どころ */
  lendingSource: "master" | "concierge";
  imei: string | null;
  modelName: string | null;
};

/** 現在SB上に存在する回線（消えたものは除く）を、貸出日の判定つきで返す */
export async function loadDeviceRows(today: string = todayJst()): Promise<DeviceRow[]> {
  const lines = await db
    .select({
      phoneKey: conciergeLines.phoneKey,
      phoneNumber: conciergeLines.phoneNumber,
      contactName: conciergeLines.contactName,
      deptName: conciergeLines.deptName,
      imei: conciergeLines.imei,
      rawJson: conciergeLines.rawJson,
    })
    .from(conciergeLines)
    .where(isNull(conciergeLines.disappearedAt));

  // 回線マスタに契約開始日が入っていればそちらを優先する
  const masterStart = new Map<string, string>();
  for (const m of await db
    .select({ phoneKey: mobileLines.phoneKey, contractStart: mobileLines.contractStart })
    .from(mobileLines)) {
    if (m.phoneKey && m.contractStart?.trim()) masterStart.set(m.phoneKey, m.contractStart.trim());
  }

  return lines.map((l) => {
    const master = masterStart.get(l.phoneKey);
    const useMaster = !!master && judgeDeviceAge(master, today).lendingDate !== null;
    let modelName: string | null = null;
    if (l.rawJson) {
      try {
        const raw = JSON.parse(l.rawJson) as Record<string, unknown>;
        const v = raw.modelNm ?? raw["機種名"];
        if (typeof v === "string" && v.trim()) modelName = v.trim();
      } catch {
        /* 壊れた raw_json は機種名なしで扱う */
      }
    }
    return {
      ...judgeDeviceAge(useMaster ? master : l.deptName, today),
      phoneKey: l.phoneKey,
      phoneNumber: l.phoneNumber,
      contactName: l.contactName,
      rawLending: l.deptName,
      lendingSource: useMaster ? ("master" as const) : ("concierge" as const),
      imei: l.imei,
      modelName,
    };
  });
}

/**
 * 貸出から2年を超えた端末のうち、まだ通知していないものをまとめて1件通知する。
 * 1台ずつ通知すると初回だけで千件を超えるため、件数のまとめ＋一覧画面へのリンクにする。
 * 毎朝の Cloud Scheduler 起動（/api/concierge/sync）から呼ぶが、通知するのは週の最初の営業日だけ
 * （通常は月曜。祝日なら翌営業日）。1週間分の新規をまとめて1通にする。失敗しても同期は止めない。
 */
export async function runDeviceReplacementCheck(): Promise<
  { skipped: true } | { newlyOver: number; totalOver: number; unknown: number }
> {
  const today = todayJst();
  if (!isFirstBusinessDayOfWeek(today)) return { skipped: true };
  const rows = await loadDeviceRows(today);
  const over = rows.filter((r) => r.status === "over");
  const unknown = rows.filter((r) => r.status === "unknown").length;

  const alerted = new Map(
    (await db.select().from(deviceReplacementAlerts)).map((a) => [a.phoneKey, a.lendingDate])
  );
  // 貸出日が変わった（入替後に再び2年を超えた）ものも新規扱い
  const fresh = over.filter((r) => alerted.get(r.phoneKey) !== r.lendingDate);

  if (fresh.length > 0) {
    const byCompany = new Map<string, number>();
    for (const r of fresh) {
      const k = r.contactName?.trim() || "（氏名なし）";
      byCompany.set(k, (byCompany.get(k) ?? 0) + 1);
    }
    const top = [...byCompany.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, n]) => `・${name}：${n}台`);
    const rest = byCompany.size - top.length;

    const slackStatus = await notify({
      level: "warn",
      category: "device_replacement",
      title: `貸出から${REPLACEMENT_YEARS}年を超えた端末が新たに${fresh.length}台あります（入替対象 計${over.length}台）`,
      body: [...top, ...(rest > 0 ? [`ほか${rest}社`] : [])].join("\n"),
      linkUrl: "/mobile/device-replacement",
      refTable: "device_replacement_alerts",
      // #comdesk_lead_cs 用。未設定なら Slack には送らない（既定の通知先には流さない）
      slack: true,
      slackWebhookUrl: process.env.SLACK_DEVICE_ALERT_WEBHOOK_URL ?? "",
    });

    // Slack に届いたものだけ通知済みにする。未設定・失敗のあいだは毎朝お知らせを出し続け、
    // Webhook が設定された朝に初めて Slack へ届いた時点で記録する（初回分を取りこぼさない）。
    if (slackStatus !== "sent") {
      return { newlyOver: fresh.length, totalOver: over.length, unknown };
    }

    // 記録に失敗した場合は翌朝もう一度同じ通知が出る（重複のほうが取りこぼしより安全）。
    const nowIso = new Date().toISOString();
    // GCSマウントのSQLiteなので、千件超を1回のコミットにまとめる
    await runInTransaction(async () => {
      for (const r of fresh) {
        await db
          .insert(deviceReplacementAlerts)
          .values({ phoneKey: r.phoneKey, lendingDate: r.lendingDate!, alertedAt: nowIso })
          .onConflictDoUpdate({
            target: deviceReplacementAlerts.phoneKey,
            set: { lendingDate: r.lendingDate!, alertedAt: nowIso },
          });
      }
    });
  }

  return { newlyOver: fresh.length, totalOver: over.length, unknown };
}
