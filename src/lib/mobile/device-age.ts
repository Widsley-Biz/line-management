/**
 * 端末の貸出日と入替判定。
 *
 * 貸出日は、回線マスタの契約開始日（mobile_lines.contract_start）があればそれを優先し、
 * 無ければ SB法人コンシェルの「部署名(1)」欄（concierge_lines.dept_name）の日付を使う。
 * 部署名(1)の表記は "2020/08/05" "25/03/31" "2024/12/3" などが混在するため、年月日がそろうものだけを日付とみなす。
 * 年の無い "10/11"・空欄・誤記（"2602/24" など）は「判定不能」として画面に残す（黙って落とさない）。
 */

/** 入替の目安（貸出から何年で入替対象か） */
export const REPLACEMENT_YEARS = 2;
/** 「もうすぐ対象」とみなす残り日数 */
export const SOON_DAYS = 90;

export type DeviceAgeStatus = "over" | "soon" | "ok" | "unknown";

/** 全角数字・全角スラッシュを半角にそろえる */
function normalize(raw: string): string {
  return raw
    .trim()
    .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[／\-－]/g, "/");
}

function ymd(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** 日付として実在するか（2/30 などを弾く） */
function isRealDate(y: number, m: number, d: number): boolean {
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/** 日本時間の今日（YYYY-MM-DD） */
export function todayJst(now: Date = new Date()): string {
  return new Date(now.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/**
 * 部署名(1)の値を貸出日（YYYY-MM-DD）に読み替える。読めなければ null。
 * 今日より後の日付は誤記とみなして null。
 */
export function parseLendingDate(raw: string | null | undefined, today: string): string | null {
  if (!raw) return null;
  const m = normalize(raw).match(/^(\d{4}|\d{2})\/(\d{1,2})\/(\d{1,2})$/);
  if (!m) return null;
  let y = Number(m[1]);
  if (m[1].length === 2) y += 2000;
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (y < 2000 || !isRealDate(y, mo, d)) return null;
  const date = ymd(y, mo, d);
  if (date > today) return null;
  return date;
}

/** date に years 年足した日（2/29 は 2/28 に寄せる） */
export function addYears(date: string, years: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const ny = y + years;
  const nd = isRealDate(ny, m, d) ? d : d - 1;
  return ymd(ny, m, nd);
}

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

export type DeviceAge = {
  status: DeviceAgeStatus;
  lendingDate: string | null;
  /** 入替対象になる日（貸出日＋2年） */
  dueDate: string | null;
  /** 貸出からの経過月数（表示用） */
  elapsedMonths: number | null;
  /** 入替対象日までの残り日数（超過していれば負） */
  daysUntilDue: number | null;
};

export function judgeDeviceAge(raw: string | null | undefined, today: string): DeviceAge {
  const lendingDate = parseLendingDate(raw, today);
  if (!lendingDate) {
    return { status: "unknown", lendingDate: null, dueDate: null, elapsedMonths: null, daysUntilDue: null };
  }
  const dueDate = addYears(lendingDate, REPLACEMENT_YEARS);
  const daysUntilDue = daysBetween(today, dueDate);
  const [ly, lm, ld] = lendingDate.split("-").map(Number);
  const [ty, tm, td] = today.split("-").map(Number);
  const elapsedMonths = (ty - ly) * 12 + (tm - lm) - (td < ld ? 1 : 0);
  const status: DeviceAgeStatus =
    daysUntilDue <= 0 ? "over" : daysUntilDue <= SOON_DAYS ? "soon" : "ok";
  return { status, lendingDate, dueDate, elapsedMonths, daysUntilDue };
}

/** "2年3ヶ月" のような表示 */
export function formatElapsed(months: number | null): string {
  if (months === null) return "—";
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y === 0) return `${m}ヶ月`;
  return m === 0 ? `${y}年` : `${y}年${m}ヶ月`;
}
