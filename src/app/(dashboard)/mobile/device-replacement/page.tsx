import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { loadDeviceRows } from "@/lib/mobile/device-replacement";
import { formatElapsed, REPLACEMENT_YEARS, SOON_DAYS, todayJst, type DeviceAgeStatus } from "@/lib/mobile/device-age";

const PAGE_SIZE = 100;

const TABS: { key: DeviceAgeStatus | "all"; label: string; tone: string }[] = [
  { key: "over", label: `${REPLACEMENT_YEARS}年超（入替対象）`, tone: "text-red-700" },
  { key: "soon", label: `${SOON_DAYS}日以内に${REPLACEMENT_YEARS}年`, tone: "text-amber-700" },
  { key: "unknown", label: "貸出日 判定不能", tone: "text-gray-700" },
  { key: "ok", label: `${REPLACEMENT_YEARS}年未満`, tone: "text-gray-700" },
  { key: "all", label: "すべて", tone: "text-gray-700" },
];

function qs(params: Record<string, string | number | undefined>) {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") u.set(k, String(v));
  const s = u.toString();
  return s ? `?${s}` : "";
}

export default async function DeviceReplacementPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const status = (TABS.find((t) => t.key === sp.status)?.key ?? "over") as DeviceAgeStatus | "all";
  const q = (sp.q ?? "").trim();
  const page = Math.max(1, Number(sp.page ?? "1") || 1);

  const today = todayJst();
  const all = await loadDeviceRows(today);
  const counts = Object.fromEntries(TABS.map((t) => [t.key, 0])) as Record<string, number>;
  for (const r of all) counts[r.status]++;
  counts.all = all.length;

  const ql = q.toLowerCase();
  const qDigits = q.replace(/\D/g, "");
  const filtered = all
    .filter((r) => status === "all" || r.status === status)
    .filter(
      (r) =>
        !ql ||
        r.phoneNumber.includes(q) ||
        (!!qDigits && r.phoneKey.includes(qDigits)) ||
        (r.contactName ?? "").toLowerCase().includes(ql) ||
        (r.imei ?? "").includes(q)
    )
    // 古い貸出日から。判定不能は会社名順
    .sort(
      (a, b) =>
        (a.lendingDate ?? "9999").localeCompare(b.lendingDate ?? "9999") ||
        (a.contactName ?? "").localeCompare(b.contactName ?? "") ||
        a.phoneNumber.localeCompare(b.phoneNumber)
    );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">端末入替対象</h1>
        <p className="text-sm text-gray-500 mt-1">
          貸出から{REPLACEMENT_YEARS}年を超えた端末は新機種への入替対象です。貸出日は回線マスタの契約開始日を優先し、無ければSB法人コンシェルの「部署名(1)」欄の日付を使っています（{today}時点）。
          新たに対象になった端末は毎週月曜（祝日なら翌営業日）にまとめてSlack（#comdesk_lead_cs）と「お知らせ」に通知します。
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/mobile/device-replacement${qs({ status: t.key, q })}`}
            className={`rounded-lg border px-3 py-2 text-sm ${
              status === t.key ? "border-gray-900 bg-gray-900 text-white" : `bg-white hover:bg-gray-50 ${t.tone}`
            }`}
          >
            {t.label}
            <span className="ml-2 font-semibold">{counts[t.key].toLocaleString()}</span>
          </Link>
        ))}
      </div>

      <form className="flex gap-2" action="/mobile/device-replacement">
        <input type="hidden" name="status" value={status} />
        <input
          name="q"
          defaultValue={q}
          placeholder="会社名・電話番号・IMEIで検索"
          className="h-9 w-80 rounded-lg border px-3 text-sm"
        />
        <button className="h-9 rounded-lg border px-3 text-sm hover:bg-gray-50">検索</button>
      </form>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-xs text-gray-500">
                <th className="p-2 text-left">提供先（SB氏名欄）</th>
                <th className="p-2 text-left w-36">電話番号</th>
                <th className="p-2 text-left w-28">貸出日</th>
                <th className="p-2 text-left w-24">経過</th>
                <th className="p-2 text-left w-28">入替対象日</th>
                <th className="p-2 text-left w-40">機種 / IMEI</th>
                {status === "unknown" || status === "all" ? (
                  <th className="p-2 text-left w-40">部署名(1)の値</th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-500">
                    該当する端末はありません
                  </td>
                </tr>
              )}
              {rows.map((r) => (
                <tr key={r.phoneKey} className="border-b hover:bg-gray-50">
                  <td className="p-2">{r.contactName || <span className="text-gray-400">（氏名なし）</span>}</td>
                  <td className="p-2 font-mono text-xs">{r.phoneNumber}</td>
                  <td className="p-2">
                    {r.lendingDate ?? <span className="text-gray-400">—</span>}
                    {r.lendingDate && (
                      <div className="text-[10px] text-gray-400">{r.lendingSource === "master" ? "回線マスタ" : "部署名(1)"}</div>
                    )}
                  </td>
                  <td className={`p-2 ${r.status === "over" ? "font-semibold text-red-700" : r.status === "soon" ? "text-amber-700" : ""}`}>
                    {formatElapsed(r.elapsedMonths)}
                  </td>
                  <td className="p-2">{r.dueDate ?? "—"}</td>
                  <td className="p-2 text-xs text-gray-600">
                    {r.modelName && <div>{r.modelName}</div>}
                    <div className="font-mono">{r.imei ?? "—"}</div>
                  </td>
                  {status === "unknown" || status === "all" ? (
                    <td className="p-2 text-xs text-gray-600">{r.rawLending || <span className="text-gray-400">（空欄）</span>}</td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          {page > 1 && (
            <Link className="rounded border px-3 py-1 hover:bg-gray-50" href={`/mobile/device-replacement${qs({ status, q, page: page - 1 })}`}>
              前へ
            </Link>
          )}
          <span className="text-gray-500">
            {page} / {totalPages}（{filtered.length.toLocaleString()}件）
          </span>
          {page < totalPages && (
            <Link className="rounded border px-3 py-1 hover:bg-gray-50" href={`/mobile/device-replacement${qs({ status, q, page: page + 1 })}`}>
              次へ
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
