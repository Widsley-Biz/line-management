import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { LineOverview } from "@/lib/mobile/line-overview";

type Tile = {
  label: string;
  value: number;
  href: string;
  note?: string;
  tone?: "default" | "warn" | "alert";
};

function TileView({ t }: { t: Tile }) {
  const tone =
    t.tone === "alert" ? "text-red-700" : t.tone === "warn" ? "text-amber-700" : "text-gray-900";
  return (
    <Link href={t.href} className="block rounded-lg border bg-white p-3 hover:border-gray-400 hover:bg-gray-50">
      <div className="text-xs text-gray-500">{t.label}</div>
      <div className={`text-2xl font-bold ${tone}`}>{t.value.toLocaleString()}</div>
      {t.note && <div className="text-[11px] text-gray-500 mt-0.5">{t.note}</div>}
    </Link>
  );
}

/** 携帯回線の全体像。数字を押すと、その中身を確認・解消できる画面へ飛ぶ */
export function MobileOverviewPanel({ overview: o }: { overview: LineOverview }) {
  const supply: Tile[] = [
    { label: "SBで契約中の回線", value: o.total, href: "/mobile/lines" },
    {
      label: "顧客に提供中",
      value: o.byCategory.customer,
      href: "/mobile/lines?cat=customer",
      note: `${o.customerCompanies.toLocaleString()}社。会社別に見る`,
    },
    {
      label: "表記ゆれ（取引先名と不一致）",
      value: o.byCategory.unmatched,
      href: "/mobile/concierge?type=line_added&match=unmatched",
      note: "押すと取引先の割り当て画面へ",
      tone: o.byCategory.unmatched > 0 ? "warn" : "default",
    },
    {
      label: "氏名欄が空欄",
      value: o.byCategory.blank,
      href: "/mobile/concierge?type=line_added&match=blank",
      note: "押すと取引先の割り当て画面へ",
      tone: o.byCategory.blank > 0 ? "warn" : "default",
    },
    { label: "在庫・返却端末", value: o.byCategory.stock, href: "/mobile/lines?cat=stock", note: "解約・再利用の候補" },
    { label: "社内・デモ", value: o.byCategory.internal, href: "/mobile/lines?cat=internal" },
  ];
  const age: Tile[] = [
    { label: "貸出から2年超（入替対象）", value: o.over, href: "/mobile/device-replacement", tone: o.over > 0 ? "alert" : "default" },
    { label: "90日以内に2年", value: o.soon, href: "/mobile/device-replacement?status=soon", tone: "warn" },
    { label: "貸出日が判定できない", value: o.unknownDate, href: "/mobile/device-replacement?status=unknown" },
  ];

  return (
    <Card className="mb-6">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">携帯回線の状況</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="text-xs font-medium text-gray-500 mb-2">何台を、どこに出しているか</div>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2">
            {supply.map((t) => (
              <TileView key={t.label} t={t} />
            ))}
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-gray-500 mb-2">端末の古さ</div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {age.map((t) => (
              <TileView key={t.label} t={t} />
            ))}
          </div>
        </div>
        <p className="text-xs text-gray-500">
          「ムダに費用がかかっている回線」「解約できる回線」は、回線ごとの原価と契約条件（回線の契約期間・端末レンタルの期間）のデータが揃いしだい追加します。
        </p>
      </CardContent>
    </Card>
  );
}
