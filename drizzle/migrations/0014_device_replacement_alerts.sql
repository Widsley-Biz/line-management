CREATE TABLE IF NOT EXISTS `device_replacement_alerts` (
	`phone_key` text PRIMARY KEY NOT NULL,
	`lending_date` text NOT NULL,
	`alerted_at` text NOT NULL
);
