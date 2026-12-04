import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { mobileLines, tenants } from "@/lib/db/schema";
import { loadDeviceRows, type DeviceRow } from "./device-replacement";
import { classifyLine, type LineCategory } from "./line-category";
import { todayJst } from "./device-age";

export type LineRow = DeviceRow & {
  category: LineCategory;
  /** 提供先の取引先名（台帳の提供先 → 氏名欄の完全一致の順）。顧客提供以外は null */
  tenantName: string | null;
};

/** SB上に今ある全回線を、提供状況と貸出日の判定つきで返す */
export async function loadLineRows(today: string = todayJst()): Promise<LineRow[]> {
  const [devices, allTenants, ledger] = await Promise.all([
    loadDeviceRows(today),
    db.select({ id: tenants.id, name: tenants.companyName }).from(tenants),
    db
      .select({ phoneKey: mobileLines.phoneKey, tenantId: mobileLines.tenantId })
      .from(mobileLines)
      .where(eq(mobileLines.status, "契約中")),
  ]);
  const tenantNameById = new Map(allTenants.map((t) => [t.id, t.name.trim()]));
  const tenantNames = new Set(allTenants.map((t) => t.name.trim()));
  const ledgerTenant = new Map<string, string>();
  for (const l of ledger) {
    const name = tenantNameById.get(l.tenantId);
    if (l.phoneKey && name) ledgerTenant.set(l.phoneKey, name);
  }

  return devices.map((d) => {
    const fromLedger = ledgerTenant.get(d.phoneKey) ?? null;
    const category = classifyLine({ contactName: d.contactName, inLedger: !!fromLedger, tenantNames });
    const contact = d.contactName?.trim() ?? "";
    return {
      ...d,
      category,
      tenantName: category === "customer" ? fromLedger ?? contact : null,
    };
  });
}

export type LineOverview = {
  total: number;
  byCategory: Record<LineCategory, number>;
  customerCompanies: number;
  over: number;
  soon: number;
  unknownDate: number;
};

export function summarize(rows: LineRow[]): LineOverview {
  const byCategory: Record<LineCategory, number> = { customer: 0, unmatched: 0, blank: 0, stock: 0, internal: 0 };
  const companies = new Set<string>();
  let over = 0, soon = 0, unknownDate = 0;
  for (const r of rows) {
    byCategory[r.category]++;
    if (r.category === "customer" && r.tenantName) companies.add(r.tenantName);
    if (r.status === "over") over++;
    else if (r.status === "soon") soon++;
    else if (r.status === "unknown") unknownDate++;
  }
  return { total: rows.length, byCategory, customerCompanies: companies.size, over, soon, unknownDate };
}
