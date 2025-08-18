-- Drop existing constraints that reference the columns we're going to drop
ALTER TABLE "registrations" DROP CONSTRAINT IF EXISTS "registrations_approved_by_fkey";

-- Drop the approval-related columns from registrations
ALTER TABLE "registrations" DROP COLUMN IF EXISTS "approved_at";
ALTER TABLE "registrations" DROP COLUMN IF EXISTS "approved_by";
ALTER TABLE "registrations" DROP COLUMN IF EXISTS "rejection_reason";

-- Update the registration_status enum to remove approval statuses
CREATE TYPE "registration_status_new" AS ENUM ('REGISTERED', 'CHECKED_IN');

-- Update the status column to use the new enum
ALTER TABLE "registrations" 
  ALTER COLUMN "status" DROP DEFAULT,
  ALTER COLUMN "status" TYPE TEXT USING 
    CASE 
      WHEN "status" = 'PENDING' THEN 'REGISTERED'::TEXT
      WHEN "status" = 'APPROVED' THEN 'REGISTERED'::TEXT
      WHEN "status" = 'REJECTED' THEN 'REGISTERED'::TEXT
      ELSE "status"::TEXT
    END;

-- Drop the old enum
DROP TYPE "registration_status";

-- Create the new enum
CREATE TYPE "registration_status" AS ENUM ('REGISTERED', 'CHECKED_IN');

-- Update the column to use the new enum
ALTER TABLE "registrations" 
  ALTER COLUMN "status" TYPE "registration_status" USING "status"::registration_status,
  ALTER COLUMN "status" SET DEFAULT 'REGISTERED';

-- Create the blocked_participants table
CREATE TABLE "blocked_participants" (
  "id" SERIAL PRIMARY KEY,
  "hackathon_id" INTEGER NOT NULL REFERENCES "hackathons"("id") ON DELETE CASCADE,
  "user_id" INTEGER NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "blocked_by" INTEGER NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "reason" TEXT,
  "is_permanent" BOOLEAN NOT NULL DEFAULT false,
  "blocked_until" TIMESTAMP(3),
  "blocked_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "blocked_participants_hackathon_id_user_id_key" UNIQUE ("hackathon_id", "user_id")
);

-- Create indexes for better query performance
CREATE INDEX "blocked_participants_user_id_idx" ON "blocked_participants"("user_id");
CREATE INDEX "blocked_participants_hackathon_id_idx" ON "blocked_participants"("hackathon_id");
CREATE INDEX "blocked_participants_blocked_until_idx" ON "blocked_participants"("blocked_until");

-- Update any existing registrations to the new status values
UPDATE "registrations" SET "status" = 'REGISTERED' WHERE "status" = 'PENDING';
UPDATE "registrations" SET "status" = 'REGISTERED' WHERE "status" = 'APPROVED';
UPDATE "registrations" SET "status" = 'REGISTERED' WHERE "status" = 'REJECTED';
