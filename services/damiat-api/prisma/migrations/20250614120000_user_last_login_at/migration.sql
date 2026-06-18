-- AlterTable
ALTER TABLE "user" ADD COLUMN "last_login_at" TIMESTAMP(3);

-- Backfill from the most recent session creation time per user.
UPDATE "user" AS u
SET "last_login_at" = s.max_created
FROM (
  SELECT "user_id", MAX("created_at") AS max_created
  FROM "session"
  GROUP BY "user_id"
) AS s
WHERE u.id = s.user_id;
