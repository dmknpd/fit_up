/*
  Warnings:

  - You are about to drop the column `coin_transaction_id` on the `expeditions` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[expedition_id]` on the table `coin_transactions` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "expeditions" DROP CONSTRAINT "expeditions_coin_transaction_id_fkey";

-- DropIndex
DROP INDEX "expeditions_coin_transaction_id_key";

-- AlterTable
ALTER TABLE "coin_transactions" ADD COLUMN     "expedition_id" UUID;

-- AlterTable
ALTER TABLE "expeditions" DROP COLUMN "coin_transaction_id";

-- CreateIndex
CREATE UNIQUE INDEX "coin_transactions_expedition_id_key" ON "coin_transactions"("expedition_id");

-- AddForeignKey
ALTER TABLE "coin_transactions" ADD CONSTRAINT "coin_transactions_expedition_id_fkey" FOREIGN KEY ("expedition_id") REFERENCES "expeditions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
