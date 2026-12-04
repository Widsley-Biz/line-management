import holidayJp from "@holiday-jp/holiday_jp";

/** "YYYY-MM-DD"（日本時間の日付）をローカル時刻の Date にする。サーバーのTZ（Cloud Run は UTC）に左右されないため */
function toLocalDate(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function shift(ymd: string, days: number): string {
  const dt = toLocalDate(ymd);
  dt.setDate(dt.getDate() + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

/** 土日・祝日（振替休日を含む）以外 */
export function isBusinessDay(ymd: string): boolean {
  const dt = toLocalDate(ymd);
  const dow = dt.getDay();
  if (dow === 0 || dow === 6) return false;
  return !holidayJp.isHoliday(dt);
}

/**
 * その週（月曜はじまり）の最初の営業日か。
 * 通常は月曜。月曜が祝日なら火曜、と翌営業日にずれる。
 */
export function isFirstBusinessDayOfWeek(ymd: string): boolean {
  if (!isBusinessDay(ymd)) return false;
  const dow = toLocalDate(ymd).getDay(); // 1=月 … 5=金
  for (let back = 1; back <= dow - 1; back++) {
    if (isBusinessDay(shift(ymd, -back))) return false;
  }
  return true;
}
