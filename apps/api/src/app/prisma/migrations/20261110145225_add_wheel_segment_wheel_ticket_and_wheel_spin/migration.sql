/*
  Warnings:

  - A unique constraint covering the columns `[wheel_spin_id]` on the table `coin_transactions` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "coin_transactions" ADD COLUMN     "wheel_spin_id" UUID;

-- CreateTable
CREATE TABLE "wheel_segments" (
    "id" UUID NOT NULL,
    "amount" INTEGER NOT NULL,
    "weight" INTEGER NOT NULL DEFAULT 1,
    "order_index" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    "deleted_at" TIMESTAMPTZ(3),

    CONSTRAINT "wheel_segments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wheel_tickets" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "level" INTEGER NOT NULL,
    "used_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wheel_tickets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wheel_spins" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "ticket_id" UUID NOT NULL,
    "segment_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wheel_spins_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "wheel_segments_order_index_key" ON "wheel_segments"("order_index") WHERE (deleted_at IS NULL);

-- CreateIndex
CREATE UNIQUE INDEX "wheel_tickets_user_id_level_key" ON "wheel_tickets"("user_id", "level");

-- CreateIndex
CREATE UNIQUE INDEX "wheel_spins_ticket_id_key" ON "wheel_spins"("ticket_id");

-- CreateIndex
CREATE INDEX "wheel_spins_user_id_created_at_idx" ON "wheel_spins"("user_id", "created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "coin_transactions_wheel_spin_id_key" ON "coin_transactions"("wheel_spin_id");

-- AddForeignKey
ALTER TABLE "coin_transactions" ADD CONSTRAINT "coin_transactions_wheel_spin_id_fkey" FOREIGN KEY ("wheel_spin_id") REFERENCES "wheel_spins"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wheel_tickets" ADD CONSTRAINT "wheel_tickets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wheel_spins" ADD CONSTRAINT "wheel_spins_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wheel_spins" ADD CONSTRAINT "wheel_spins_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "wheel_tickets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wheel_spins" ADD CONSTRAINT "wheel_spins_segment_id_fkey" FOREIGN KEY ("segment_id") REFERENCES "wheel_segments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
