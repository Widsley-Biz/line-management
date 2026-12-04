// 実行: npx tsx --test tests/line-category.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { classifyLine } from "../src/lib/mobile/line-category";

const tenantNames = new Set(["株式会社USEN", "BRANU株式会社"]);
const c = (contactName: string | null, inLedger = false) => classifyLine({ contactName, inLedger, tenantNames });

test("取引先名と完全一致・台帳登録済みは顧客提供", () => {
  assert.equal(c("株式会社USEN"), "customer");
  assert.equal(c(" BRANU株式会社 "), "customer");
  assert.equal(c("USEN Business Design 株式会", true), "customer");
  assert.equal(c("", true), "customer");
});

test("空欄・在庫・社内・表記ゆれ", () => {
  assert.equal(c(null), "blank");
  assert.equal(c("  "), "blank");
  assert.equal(c("在庫"), "stock");
  assert.equal(c("返却端末（ポート株式会社）"), "stock");
  assert.equal(c("社内（QAで利用）"), "internal");
  assert.equal(c("株式会社プロリーチ（デモ機）"), "internal");
  assert.equal(c("USEN Business Design 株式会"), "unmatched");
});
