import { and, notLike, sql, type SQL } from "drizzle-orm";
import { conciergeDiffs, tenants } from "@/lib/db/schema";
import { INTERNAL_KEYWORDS, STOCK_KEYWORDS } from "@/lib/mobile/line-category";

/**
 * 新規開通の差分を「SBの氏名欄」の状態で絞り込む条件。ダッシュボードの「表記ゆれ」「空欄」から飛んでくる。
 *  - blank:     氏名欄が空欄
 *  - unmatched: 取引先名と一致しない（在庫・返却端末・社内・デモは除く）
 * 判定は src/lib/mobile/line-category.ts の classifyLine と同じ規則。
 */
export type NameMatch = "unmatched" | "blank";

export function parseNameMatch(v: string | null | undefined): NameMatch | "" {
  return v === "unmatched" || v === "blank" ? v : "";
}

export function nameMatchCondition(match: NameMatch): SQL {
  const name = sql`trim(coalesce(${conciergeDiffs.baseConciergeValue}, ''))`;
  if (match === "blank") return sql`${name} = ''`;
  const tenantNames = sql`(select trim(${tenants.companyName}) from ${tenants})`;
  return and(
    sql`${name} <> ''`,
    sql`${name} not in ${tenantNames}`,
    ...[...STOCK_KEYWORDS, ...INTERNAL_KEYWORDS].map((k) => notLike(conciergeDiffs.baseConciergeValue, `%${k}%`))
  )!;
}
