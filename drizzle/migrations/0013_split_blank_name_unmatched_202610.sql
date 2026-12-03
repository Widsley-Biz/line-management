-- 2026-10利用分の携帯未照合で、氏名なしの46回線（計8,527円）が1件にまとめられていた行を、電話番号ごとに分ける。
-- 取込処理の不具合（氏名で束ねていた）の後始末。金額は 12/2 取込の請求ファイル（billing_priceitem）から回線ごとに再集計した値。
-- 元の行が pending のときだけ実行する（既に割当・対象外にされていたら何もしない＝二重計上しない）。
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '20b45c40-6827-4fa4-a127-8d2964989b9f','2026-10','','070-3224-1286',209,'{"通信料　メール（ＳＭＳ）（他社宛）": 9, "通話料　通信サービス「０５７０等」": 200}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT 'e83a51b4-ae3b-467c-946e-3806e943358a','2026-10','','070-5677-0217',342,'{"通信料　メール（ＳＭＳ）": 123, "通信料　メール（ＳＭＳ）（他社宛）": 219}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '6ef1a668-7a2b-42fa-9ca7-924a9b5e2168','2026-10','','070-6410-5311',600,'{"通話料　通信サービス「０５７０等」": 600}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT 'f34cb7d0-3a7a-422b-806e-9379bc1ff306','2026-10','','070-6464-5083',2247,'{"通信料　メール（ＳＭＳ）": 435, "通信料　メール（ＳＭＳ）（他社宛）": 1812}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '30b8b3f7-eb0f-4479-aec1-17ffdea9b3e9','2026-10','','070-6498-9733',441,'{"通信料　メール（ＳＭＳ）": 129, "通信料　メール（ＳＭＳ）（他社宛）": 312}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '7cde9d07-a334-444d-af30-47c96fde9109','2026-10','','070-6534-2466',300,'{"通話料　通信サービス「０５７０等」": 300}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '52ce065e-5971-41e7-869d-f43f9410ac00','2026-10','','070-6551-7907',495,'{"通信料　メール（ＳＭＳ）": 168, "通信料　メール（ＳＭＳ）（他社宛）": 327}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '5cd75619-0706-46c5-9a5b-a6439dacc828','2026-10','','070-6686-9020',1050,'{"通信料　メール（ＳＭＳ）": 249, "通信料　メール（ＳＭＳ）（他社宛）": 801}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT 'bfa4e084-da3b-4127-9031-030a6c4a5de7','2026-10','','070-6999-2992',300,'{"通信料　メール（ＳＭＳ）": 66, "通信料　メール（ＳＭＳ）（他社宛）": 234}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '17210de3-79a7-4037-81e2-ac8d4af2d943','2026-10','','080-3243-6021',1038,'{"通信料　メール（ＳＭＳ）": 327, "通信料　メール（ＳＭＳ）（他社宛）": 711}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '5c39a6e2-5fed-4e25-b8fd-578226e6a4b1','2026-10','','080-3338-5864',15,'{"通信料　メール（ＳＭＳ）": 3, "通信料　メール（ＳＭＳ）（他社宛）": 12}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '1b110c38-8862-4c3f-a5cf-78882791f0cf','2026-10','','080-3338-5905',15,'{"通信料　メール（ＳＭＳ）": 3, "通信料　メール（ＳＭＳ）（他社宛）": 12}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '4f17f627-27fd-4592-8e3f-ab72feeed3ed','2026-10','','080-3338-5926',3,'{"通信料　メール（ＳＭＳ）": 3}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT 'aa22ac9d-cdbb-431b-b403-6f615543cee3','2026-10','','080-3338-6173',33,'{"通信料　メール（ＳＭＳ）": 27, "通信料　メール（ＳＭＳ）（他社宛）": 6}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '605d739b-e744-49a2-8bff-2b4e5e283e77','2026-10','','080-3338-6176',18,'{"通信料　メール（ＳＭＳ）": 9, "通信料　メール（ＳＭＳ）（他社宛）": 9}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '93562eaa-5e68-429d-8201-6bc6c5ae7327','2026-10','','080-3338-6330',12,'{"通信料　メール（ＳＭＳ）": 9, "通信料　メール（ＳＭＳ）（他社宛）": 3}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '624f8a7e-bb22-4ffe-aee8-6fd5d11be2fd','2026-10','','080-3338-6332',102,'{"通信料　メール（ＳＭＳ）": 18, "通信料　メール（ＳＭＳ）（他社宛）": 84}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '2b3439b1-c7e1-467d-a891-631e4e0cab05','2026-10','','080-3338-6364',60,'{"通信料　メール（ＳＭＳ）（他社宛）": 60}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '4c6d3c70-ea3d-4ddd-a163-7bae42852251','2026-10','','080-3357-9830',9,'{"通信料　メール（ＳＭＳ）": 6, "通信料　メール（ＳＭＳ）（他社宛）": 3}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT 'b785b4b4-f826-4313-8032-afec39465be9','2026-10','','080-3358-0185',15,'{"通信料　メール（ＳＭＳ）": 15}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '8d3c3ce8-028e-4dc9-9465-404b8b6b14ea','2026-10','','080-3358-1461',9,'{"通信料　メール（ＳＭＳ）（他社宛）": 9}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '2656c8cb-97c8-4648-bda5-b7db2999311d','2026-10','','080-3358-1914',3,'{"通信料　メール（ＳＭＳ）": 3}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '5cc39c68-1542-42fa-891e-fd4c6fcc5d72','2026-10','','080-3358-2044',3,'{"通信料　メール（ＳＭＳ）（他社宛）": 3}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT 'd7a98bea-9b00-4332-b38e-bbe56cfa0246','2026-10','','080-3358-2095',27,'{"通信料　メール（ＳＭＳ）": 3, "通信料　メール（ＳＭＳ）（他社宛）": 24}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT 'b8adedfa-d165-4809-b374-47425f36205e','2026-10','','080-3358-2451',3,'{"通信料　メール（ＳＭＳ）": 3}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '7b60dfbb-822f-4716-90fc-31b0e402dba3','2026-10','','080-3358-2509',3,'{"通信料　メール（ＳＭＳ）（他社宛）": 3}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT 'f764a238-eeb7-4372-81f1-076b5dbd7f71','2026-10','','080-3358-2785',12,'{"通信料　メール（ＳＭＳ）": 6, "通信料　メール（ＳＭＳ）（他社宛）": 6}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '39b95750-0dd6-47d7-850b-16248f7f715c','2026-10','','080-3358-2886',159,'{"通信料　メール（ＳＭＳ）（他社宛）": 159}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '20b33ff2-ae18-4afe-94f3-dc60a9584f33','2026-10','','080-3358-3044',42,'{"通信料　メール（ＳＭＳ）": 15, "通信料　メール（ＳＭＳ）（他社宛）": 27}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT 'bb88b82a-4f3a-4b9f-84ea-4a9a9c451b31','2026-10','','080-3358-3176',54,'{"通信料　メール（ＳＭＳ）": 24, "通信料　メール（ＳＭＳ）（他社宛）": 30}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '0871b9d9-5294-4620-aca8-f53129dc0553','2026-10','','080-3358-3260',27,'{"通信料　メール（ＳＭＳ）（他社宛）": 27}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT 'decf6ac7-88c0-44c6-b1b1-88c76594df2d','2026-10','','080-3358-3770',147,'{"通信料　メール（ＳＭＳ）（他社宛）": 147}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT 'be2589e2-039d-4992-b540-13d218d1c842','2026-10','','080-3358-3913',78,'{"通信料　メール（ＳＭＳ）（他社宛）": 78}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '760ef80c-3197-47e0-9b64-2668f224a485','2026-10','','080-3358-3930',66,'{"通信料　メール（ＳＭＳ）（他社宛）": 6, "通話料　通信サービス「０５７０等」": 60}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT 'c0a68007-3d71-4eff-9c63-f8d686bf6eab','2026-10','','080-3358-3978',12,'{"通信料　メール（ＳＭＳ）（他社宛）": 12}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '17d71a17-684f-416c-ad1d-912fc9c7985d','2026-10','','080-3358-4616',12,'{"通信料　メール（ＳＭＳ）": 3, "通信料　メール（ＳＭＳ）（他社宛）": 9}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT 'd1e0437c-d134-44be-a85b-343668927167','2026-10','','080-3358-5501',30,'{"通信料　メール（ＳＭＳ）": 6, "通信料　メール（ＳＭＳ）（他社宛）": 24}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '6cd57e45-5cc8-4178-9a68-38082f977d6e','2026-10','','080-3358-5505',42,'{"通信料　メール（ＳＭＳ）": 6, "通信料　メール（ＳＭＳ）（他社宛）": 36}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '269df4e2-b023-481b-9a2f-e5b6486089b2','2026-10','','080-3906-5920',3,'{"通信料　メール（ＳＭＳ）（他社宛）": 3}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT 'f4cda45e-a64a-4f2a-8aaa-263757a53d1c','2026-10','','080-4148-4109',220,'{"通話料　通信サービス「０５７０等」": 220}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '6cf2815a-ca09-4dc5-8d3c-8dfafb50f322','2026-10','','080-4642-8750',159,'{"通信料　メール（ＳＭＳ）": 69, "通信料　メール（ＳＭＳ）（他社宛）": 90}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '2317e167-1766-4580-aa97-cb10d98ce5a8','2026-10','','080-4964-3117',21,'{"通信料　メール（ＳＭＳ）": 9, "通信料　メール（ＳＭＳ）（他社宛）": 12}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT 'fd3941e3-6eb7-48dd-ba8f-8f3d73a220b2','2026-10','','080-7123-1699',40,'{"通話料　通信サービス「０５７０等」": 40}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '5f83880d-8f2b-4a1b-b4a9-873c387e736f','2026-10','','080-9415-6052',12,'{"通信料　メール（ＳＭＳ）（他社宛）": 12}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '16540569-c1d1-43d0-b4d8-bab8232d1ee1','2026-10','','090-1719-9443',15,'{"通信料　メール（ＳＭＳ）": 15}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
INSERT OR IGNORE INTO `mobile_import_unmatched` (`id`,`year_month`,`raw_name`,`phone_number`,`overage_total`,`items_json`,`status`,`imported_at`,`created_at`,`updated_at`)
SELECT '3c173c8f-97c9-4cc9-aa4c-e7d55d6390b6','2026-10','','090-4263-8052',24,'{"通信料　メール（ＳＭＳ）（他社宛）": 24}','pending','2026-12-02T08:23:54.597Z','2026-12-03T00:00:00.000Z','2026-12-03T00:00:00.000Z' WHERE EXISTS (SELECT 1 FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending');
--> statement-breakpoint
DELETE FROM `mobile_import_unmatched` WHERE `id` = '7995ef24-daa7-4db9-927c-ff13fc97f53f' AND `status` = 'pending';
