CREATE TABLE `seats` (
	`id` text PRIMARY KEY NOT NULL,
	`show` text NOT NULL,
	`owner` text NOT NULL,
	`expires` integer NOT NULL,
	`ticket` text,
	`details` text
);
