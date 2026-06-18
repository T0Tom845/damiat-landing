-- CreateEnum
CREATE TYPE "password_status" AS ENUM ('active', 'pending', 'expired');

-- AlterTable
ALTER TABLE "user" ADD COLUMN "password_status" "password_status" NOT NULL DEFAULT 'pending';
