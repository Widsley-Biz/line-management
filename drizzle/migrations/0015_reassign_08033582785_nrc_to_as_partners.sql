-- 2026-10利用分の携帯未照合 080-3358-2785（氏名なし・12円）を、誤って割り当てた株式会社NRCから AS-PARTNERS株式会社 へ付け替える。
-- 12/7 10:46 に画面から NRC に割り当てたもの。画面に割当の取り消し機能がないため、ここで直す。
-- 今も NRC に割り当てられているときだけ実行する（付け替え済み・別の状態なら何もしない＝二重計上しない）。
-- 文の順番に意味がある: 条件に使う未照合行の割当先は最後に書き換える。
UPDATE `mobile_usages` SET `overage_total` = `overage_total` - 12, `total_lines` = `total_lines` - 1, `updated_at` = '2026-12-07T03:00:00.000Z'
WHERE `id` = '71eab63d-25d2-4a8c-b25c-550acadfc35e'
  AND EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = 'f764a238-eeb7-4372-81f1-076b5dbd7f71' AND `status` = 'resolved' AND `resolved_tenant_id` = '4ef07def-3c87-4a56-abc3-145bc7a8840c');
--> statement-breakpoint
UPDATE `mobile_usages` SET `overage_total` = `overage_total` + 12, `total_lines` = `total_lines` + 1, `sf_status` = '未送信', `updated_at` = '2026-12-07T03:00:00.000Z'
WHERE `id` = '1bd3c7a8-4861-440a-9b7b-602fbb245df7'
  AND EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = 'f764a238-eeb7-4372-81f1-076b5dbd7f71' AND `status` = 'resolved' AND `resolved_tenant_id` = '4ef07def-3c87-4a56-abc3-145bc7a8840c');
--> statement-breakpoint
UPDATE `mobile_usage_details` SET `mobile_usage_id` = '1bd3c7a8-4861-440a-9b7b-602fbb245df7', `tenant_id` = 'bda2b30e-69bf-44b5-a592-077d6bdfeffa'
WHERE `id` IN ('bc71c476-beca-4614-9bb7-496337d9d57d', '27942388-7ffd-411b-83d1-2423f045b1b0')
  AND `tenant_id` = '4ef07def-3c87-4a56-abc3-145bc7a8840c'
  AND EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = 'f764a238-eeb7-4372-81f1-076b5dbd7f71' AND `status` = 'resolved' AND `resolved_tenant_id` = '4ef07def-3c87-4a56-abc3-145bc7a8840c');
--> statement-breakpoint
INSERT INTO `audit_logs` (`id`, `user_id`, `action_type`, `message`, `target_table`, `target_id`, `before_json`, `after_json`, `created_at`)
SELECT '5b1f7c2e-0d4a-4e8b-9c51-0815a3358278', '3f9bb6f0-706f-4397-968a-95378ac45ffa', 'unmatched_assign',
  '携帯未照合の割当先を付け替え: 080-3358-2785（2026-10） 株式会社NRC → AS-PARTNERS株式会社 / 超過額 12円',
  'mobile_import_unmatched', 'f764a238-eeb7-4372-81f1-076b5dbd7f71',
  '{"companyName":"株式会社NRC","tenantId":"4ef07def-3c87-4a56-abc3-145bc7a8840c"}',
  '{"phoneNumber":"080-3358-2785","yearMonth":"2026-10","overageTotal":12,"companyName":"AS-PARTNERS株式会社","tenantId":"bda2b30e-69bf-44b5-a592-077d6bdfeffa","usageId":"1bd3c7a8-4861-440a-9b7b-602fbb245df7"}',
  '2026-12-07T12:00:00.000+09:00'
WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = 'f764a238-eeb7-4372-81f1-076b5dbd7f71' AND `status` = 'resolved' AND `resolved_tenant_id` = '4ef07def-3c87-4a56-abc3-145bc7a8840c');
--> statement-breakpoint
UPDATE `mobile_import_unmatched` SET `resolved_tenant_id` = 'bda2b30e-69bf-44b5-a592-077d6bdfeffa', `updated_at` = '2026-12-07T03:00:00.000Z'
WHERE `id` = 'f764a238-eeb7-4372-81f1-076b5dbd7f71' AND `status` = 'resolved' AND `resolved_tenant_id` = '4ef07def-3c87-4a56-abc3-145bc7a8840c';
