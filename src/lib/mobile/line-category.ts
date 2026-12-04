/**
 * SB回線（concierge_lines）を「誰に出している回線か」で分類する。
 *
 * 判定の材料は SBコンシェルの氏名欄（運用上、提供先の会社名が入る）と台帳（mobile_lines）。
 *  - 台帳に提供先つきで登録済み、または氏名欄が取引先名と完全一致 → 顧客提供
 *  - 氏名欄が空欄 → 空欄
 *  - 「在庫」「返却端末」→ 在庫・返却（解約候補）
 *  - 「社内」「デモ」→ 社内・デモ
 *  - それ以外 → 表記ゆれ（取引先名と一致しない。コンシェル同期画面で取引先に割り当てて解消する）
 *
 * 完全一致にこだわるのは請求取込（氏名→取引先）と同じ規則にそろえるため。
 */

export type LineCategory = "customer" | "unmatched" | "blank" | "stock" | "internal";

export const LINE_CATEGORY_LABELS: Record<LineCategory, string> = {
  customer: "顧客提供",
  unmatched: "表記ゆれ（取引先名と不一致）",
  blank: "氏名欄が空欄",
  stock: "在庫・返却端末",
  internal: "社内・デモ",
};

export const STOCK_KEYWORDS = ["在庫", "返却端末"];
export const INTERNAL_KEYWORDS = ["社内", "デモ"];

export function classifyLine(params: {
  contactName: string | null;
  /** 台帳に提供先つきで登録済み（解約済を除く） */
  inLedger: boolean;
  tenantNames: Set<string>;
}): LineCategory {
  const name = (params.contactName ?? "").trim();
  if (params.inLedger) return "customer";
  if (name && params.tenantNames.has(name)) return "customer";
  if (!name) return "blank";
  if (STOCK_KEYWORDS.some((k) => name.includes(k))) return "stock";
  if (INTERNAL_KEYWORDS.some((k) => name.includes(k))) return "internal";
  return "unmatched";
}
