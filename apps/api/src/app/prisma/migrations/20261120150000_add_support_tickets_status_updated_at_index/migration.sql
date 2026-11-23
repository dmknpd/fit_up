-- DropIndex
DROP INDEX "support_tickets_status_created_at_idx";

-- CreateIndex
CREATE INDEX "support_tickets_status_updated_at_idx" ON "support_tickets"("status", "updated_at");
