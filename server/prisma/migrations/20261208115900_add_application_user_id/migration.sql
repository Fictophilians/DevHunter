-- Add per-user ownership to Application and assign any legacy single-user rows to the earliest User.
ALTER TABLE "Application" ADD COLUMN "userId" TEXT;

UPDATE "Application"
SET "userId" = (SELECT "id" FROM "User" ORDER BY "createdAt" ASC LIMIT 1)
WHERE "userId" IS NULL;

ALTER TABLE "Application" ALTER COLUMN "userId" SET NOT NULL;

CREATE INDEX "Application_userId_appliedAt_idx" ON "Application"("userId", "appliedAt");
CREATE INDEX "Application_userId_status_idx" ON "Application"("userId", "status");

ALTER TABLE "Application"
ADD CONSTRAINT "Application_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
