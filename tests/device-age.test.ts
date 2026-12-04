// 実行: npx tsx --test tests/device-age.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { addYears, formatElapsed, judgeDeviceAge, parseLendingDate } from "../src/lib/mobile/device-age";

const TODAY = "2026-12-04";

test("年月日がそろう表記は貸出日として読む", () => {
  assert.equal(parseLendingDate("2020/08/05", TODAY), "2020-08-05");
  assert.equal(parseLendingDate("25/03/31", TODAY), "2025-03-31");
  assert.equal(parseLendingDate("2024/12/3", TODAY), "2024-12-03");
  assert.equal(parseLendingDate("25/3/26", TODAY), "2025-03-26");
  assert.equal(parseLendingDate(" ２０２４／１１／２９ ", TODAY), "2024-11-29");
  assert.equal(parseLendingDate("2024-01-01", TODAY), "2024-01-01"); // 回線マスタの契約開始日
});

test("年が無い・誤記・未来日・実在しない日は読まない", () => {
  for (const v of ["", null, undefined, "10/11", "2602/24", "2011", "OK", "62/03/30", "2026/12/05", "2025/02/30", "エンタープライズ事業部"]) {
    assert.equal(parseLendingDate(v as string | null, TODAY), null, String(v));
  }
});

test("貸出から2年ちょうどの日に入替対象になる", () => {
  assert.equal(judgeDeviceAge("2024/12/04", TODAY).status, "over");
  assert.equal(judgeDeviceAge("2024/12/05", TODAY).status, "soon");
  assert.equal(judgeDeviceAge("2025/03/04", TODAY).status, "soon"); // 残り90日
  assert.equal(judgeDeviceAge("2025/03/05", TODAY).status, "ok");
  assert.equal(judgeDeviceAge("10/11", TODAY).status, "unknown");
});

test("うるう日と経過表示", () => {
  assert.equal(addYears("2024-02-29", 2), "2026-02-28");
  assert.equal(judgeDeviceAge("2020/08/05", TODAY).elapsedMonths, 75);
  assert.equal(formatElapsed(75), "6年3ヶ月");
  assert.equal(formatElapsed(24), "2年");
  assert.equal(formatElapsed(5), "5ヶ月");
});
