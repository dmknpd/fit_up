/*
  Warnings:

  - The values [in_progress] on the enum `SupportTicketStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "SupportTicketStatus_new" AS ENUM ('open', 'pending', 'resolved', 'closed');
ALTER TABLE "public"."support_tickets" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "support_tickets" ALTER COLUMN "status" TYPE "SupportTicketStatus_new" USING ("status"::text::"SupportTicketStatus_new");
ALTER TYPE "SupportTicketStatus" RENAME TO "SupportTicketStatus_old";
ALTER TYPE "SupportTicketStatus_new" RENAME TO "SupportTicketStatus";
DROP TYPE "public"."SupportTicketStatus_old";
ALTER TABLE "support_tickets" ALTER COLUMN "status" SET DEFAULT 'open';
COMMIT;
