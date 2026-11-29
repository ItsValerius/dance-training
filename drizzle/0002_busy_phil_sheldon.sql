DROP INDEX "assignment_plan_idx";--> statement-breakpoint
DROP INDEX "assignment_user_idx";--> statement-breakpoint
DROP INDEX "assignment_group_idx";--> statement-breakpoint
DROP INDEX "category_name_unique";--> statement-breakpoint
DROP INDEX "completion_plan_idx";--> statement-breakpoint
DROP INDEX "exercise_slug_unique";--> statement-breakpoint
DROP INDEX "exercise_category_category_idx";--> statement-breakpoint
DROP INDEX "group_name_unique";--> statement-breakpoint
DROP INDEX "group_member_user_idx";--> statement-breakpoint
DROP INDEX "invitation_token_hash_unique";--> statement-breakpoint
DROP INDEX "plan_exercise_exercise_idx";--> statement-breakpoint
DROP INDEX "training_plan_due_idx";--> statement-breakpoint
DROP INDEX "account_userId_idx";--> statement-breakpoint
DROP INDEX "session_token_unique";--> statement-breakpoint
DROP INDEX "session_userId_idx";--> statement-breakpoint
DROP INDEX "user_email_unique";--> statement-breakpoint
DROP INDEX "verification_identifier_idx";--> statement-breakpoint
ALTER TABLE `exercise` ALTER COLUMN "youtube_id" TO "youtube_id" text;--> statement-breakpoint
CREATE INDEX `assignment_plan_idx` ON `assignment` (`plan_id`);--> statement-breakpoint
CREATE INDEX `assignment_user_idx` ON `assignment` (`user_id`);--> statement-breakpoint
CREATE INDEX `assignment_group_idx` ON `assignment` (`group_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `category_name_unique` ON `category` (`name`);--> statement-breakpoint
CREATE INDEX `completion_plan_idx` ON `completion` (`plan_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `exercise_slug_unique` ON `exercise` (`slug`);--> statement-breakpoint
CREATE INDEX `exercise_category_category_idx` ON `exercise_category` (`category_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `group_name_unique` ON `group` (`name`);--> statement-breakpoint
CREATE INDEX `group_member_user_idx` ON `group_member` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `invitation_token_hash_unique` ON `invitation` (`token_hash`);--> statement-breakpoint
CREATE INDEX `plan_exercise_exercise_idx` ON `plan_exercise` (`exercise_id`);--> statement-breakpoint
CREATE INDEX `training_plan_due_idx` ON `training_plan` (`due_date`);--> statement-breakpoint
CREATE INDEX `account_userId_idx` ON `account` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `session_token_unique` ON `session` (`token`);--> statement-breakpoint
CREATE INDEX `session_userId_idx` ON `session` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `user_email_unique` ON `user` (`email`);--> statement-breakpoint
CREATE INDEX `verification_identifier_idx` ON `verification` (`identifier`);