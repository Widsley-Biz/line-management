// 実行: npx tsx --test tests/jp-business-day.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { isBusinessDay, isFirstBusinessDayOfWeek } from "../src/lib/jp-business-day";

test("通常の週は月曜だけ", () => {
  assert.equal(isFirstBusinessDayOfWeek("2026-12-07"), true); // 月
  for (const d of ["2026-12-04", "2026-12-05", "2026-12-06", "2026-12-08", "2026-12-11"]) {
    assert.equal(isFirstBusinessDayOfWeek(d), false, d);
  }
});

test("月曜が祝日なら翌営業日", () => {
  assert.equal(isBusinessDay("2027-01-11"), false); // 成人の日
  assert.equal(isFirstBusinessDayOfWeek("2027-01-11"), false);
  assert.equal(isFirstBusinessDayOfWeek("2027-01-12"), true); // 火
  assert.equal(isFirstBusinessDayOfWeek("2027-01-13"), false);
});

test("振替休日の月曜も翌営業日にずれる", () => {
  // 2026-05-03(日) 憲法記念日 → 5/4 みどりの日, 5/5 こどもの日, 5/6 振替休日
  assert.equal(isFirstBusinessDayOfWeek("2026-05-04"), false);
  assert.equal(isFirstBusinessDayOfWeek("2026-05-06"), false);
  assert.equal(isFirstBusinessDayOfWeek("2026-05-07"), true); // 木
  assert.equal(isFirstBusinessDayOfWeek("2026-05-08"), false);
});
