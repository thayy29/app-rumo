CREATE TABLE `preparo` (
	`item_id` text PRIMARY KEY NOT NULL,
	`feito_em` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `track` ADD `aprendizado` text;