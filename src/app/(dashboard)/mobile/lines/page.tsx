import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { loadLineRows } from "@/lib/mobile/line-overview";
import { LINE_CATEGORY_LABELS, type LineCategory } from "@/lib/mobile/line-category";
import { formatElapsed, todayJst } from "@/lib/mobile/device-age";

const PAGE_SIZE = 100;
const CATS: (LineCategory | "all")[] = ["all", "customer", "unmatched", "blank", "stock", "internal"];

function qs(params: Record<string, string | number | undefined>) {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") u.set(k, String(v));
  const s = u.toString();
  return s ? `?${s}` : "";
}

const BADGE: Record<LineCategory, string> = {
  customer: "bg-blue-50 text-blue-700",
  unmatched: "bg-amber-50 text-amber-700",
  blank: "bg-gray-100 text-gray-600",
  stock: "bg-purple-50 text-purple-700",
  internal: "bg-green-50 text-green-700",
};

export default async function MobileLinesPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string; q?: string; company?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const cat = (CATS.includes(sp.cat as LineCategory) ? sp.cat : "all") as LineCategory | "all";
  const q = (sp.q ?? "").trim();
  const company = (sp.company ?? "").trim();
  const page = Math.max(1, Number(sp.page ?? "1") || 1);

  const today = todayJst();
  const all = await loadLineRows(today);
  const counts: Record<string, number> = { all: all.length };
  for (const r of all) counts[r.category] = (counts[r.category] ?? 0) + 1;

  /** 会社ごとのまとまりの名前（顧客提供は取引先名、それ以外はSBの氏名欄） */
  const groupName = (r: (typeof all)[number]) => r.tenantName ?? (r.contactName?.trim() || "（氏名なし）");

  const inCat = all.filter((r) => cat === "all" || r.category === cat);
  const companyCounts = new Map<string, number>();
  for (const r of inCat) companyCounts.set(groupName(r), (companyCounts.get(groupName(r)) ?? 0) + 1);
  const companyList = [...companyCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  const qDigits = q.replace(/\D/g, "");
  const ql = q.toLowerCase();
  const filtered = inCat
    .filter((r) => !company || groupName(r) === company)
    .filter(
      (r) =>
        !q ||
        (!!qDigits && r.phoneKey.includes(qDigits)) ||
        groupName(r).toLowerCase().includes(ql) ||
        (r.contactName ?? "").toLowerCase().includes(ql) ||
        (r.imei ?? "").includes(q)
    )
    // 会社名順 → 電話番号順（会社ごとにまとまって見えるように）
    .sort((a, b) => groupName(a).localeCompare(groupName(b), "ja") || a.phoneNumber.localeCompare(b.phoneNumber));
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">SB回線一覧</h1>
        <p className="text-sm text-gray-500 mt-1">
          ソフトバンクで契約中の全回線と、どの会社に出しているか（{today}時点）。提供先は台帳の登録、無ければSBコンシェルの氏名欄で判定しています。
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATS.map((k) => (
          <Link
            key={k}
            href={`/mobile/lines${qs({ cat: k === "all" ? undefined : k, q })}`}
            className={`rounded-lg border px-3 py-2 text-sm ${
              cat === k ? "border-gray-900 bg-gray-900 text-white" : "bg-white hover:bg-gray-50 text-gray-700"
            }`}
          >
            {k === "all" ? "すべて" : LINE_CATEGORY_LABELS[k]}
            <span className="ml-2 font-semibold">{(counts[k] ?? 0).toLocaleString()}</span>
          </Link>
        ))}
      </div>

      {(cat === "unmatched" || cat === "blank") && (
        <p className="text-sm rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-amber-800">
          取引先への割り当ては
          <Link className="underline mx-1" href={`/mobile/concierge${qs({ type: "line_added", match: cat })}`}>
            コンシェル同期（新規開通）
          </Link>
          で行います。割り当てると台帳に登録され、ここでは「顧客提供」に移ります。
        </p>
      )}

      <form className="flex gap-2" action="/mobile/lines">
        {cat !== "all" && <input type="hidden" name="cat" value={cat} />}
        <input
          name="q"
          defaultValue={q}
          placeholder="会社名・電話番号・IMEIで検索"
          className="h-9 w-80 rounded-lg border px-3 text-sm"
        />
        <button className="h-9 rounded-lg border px-3 text-sm hover:bg-gray-50">検索</button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4">
        <Card className="self-start">
          <CardContent className="p-0 max-h-[70vh] overflow-y-auto">
            <div className="px-3 py-2 text-xs text-gray-500 border-b">会社別（{companyList.length.toLocaleString()}社）</div>
            {company && (
              <Link href={`/mobile/lines${qs({ cat: cat === "all" ? undefined : cat, q })}`} className="block px-3 py-2 text-xs text-blue-600 border-b hover:bg-gray-50">
                ← 絞り込みを解除
              </Link>
            )}
            {companyList.map(([name, n]) => (
              <Link
                key={name}
                href={`/mobile/lines${qs({ cat: cat === "all" ? undefined : cat, company: name })}`}
                className={`flex justify-between gap-2 px-3 py-1.5 text-xs hover:bg-gray-50 ${company === name ? "bg-gray-100 font-semibold" : ""}`}
              >
                <span className="truncate">{name}</span>
                <span className="shrink-0 text-gray-500">{n.toLocaleString()}</span>
              </Link>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-3">
          <Card>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-xs text-gray-500">
                    <th className="p-2 text-left">提供先</th>
                    <th className="p-2 text-left w-36">電話番号</th>
                    <th className="p-2 text-left w-32">区分</th>
                    <th className="p-2 text-left w-28">貸出日</th>
                    <th className="p-2 text-left w-24">経過</th>
                    <th className="p-2 text-left w-40">IMEI</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-gray-500">
                        該当する回線はありません
                      </td>
                    </tr>
                  )}
                  {rows.map((r) => (
                    <tr key={r.phoneKey} className="border-b hover:bg-gray-50">
                      <td className="p-2">
                        <div>{groupName(r)}</div>
                        {r.tenantName && r.contactName?.trim() !== r.tenantName && (
                          <div className="text-[11px] text-gray-400">SB氏名欄: {r.contactName?.trim() || "（空欄）"}</div>
                        )}
                      </td>
                      <td className="p-2 font-mono text-xs">{r.phoneNumber}</td>
                      <td className="p-2">
                        <span className={`rounded px-1.5 py-0.5 text-[11px] ${BADGE[r.category]}`}>
                          {LINE_CATEGORY_LABELS[r.category].replace(/（.*）/, "")}
                        </span>
                      </td>
                      <td className="p-2">{r.lendingDate ?? <span className="text-gray-400">—</span>}</td>
                      <td className={`p-2 ${r.status === "over" ? "font-semibold text-red-700" : r.status === "soon" ? "text-amber-700" : ""}`}>
                        {formatElapsed(r.elapsedMonths)}
                      </td>
                      <td className="p-2 font-mono text-xs text-gray-600">{r.imei ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 text-sm">
              {page > 1 && (
                <Link className="rounded border px-3 py-1 hover:bg-gray-50" href={`/mobile/lines${qs({ cat: cat === "all" ? undefined : cat, q, company, page: page - 1 })}`}>
                  前へ
                </Link>
              )}
              <span className="text-gray-500">
                {page} / {totalPages}（{filtered.length.toLocaleString()}件）
              </span>
              {page < totalPages && (
                <Link className="rounded border px-3 py-1 hover:bg-gray-50" href={`/mobile/lines${qs({ cat: cat === "all" ? undefined : cat, q, company, page: page + 1 })}`}>
                  次へ
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
