/*
  Warnings:

  - A unique constraint covering the columns `[stripe_product_id]` on the table `coin_packs` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[stripe_price_id]` on the table `coin_packs` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `stripe_price_id` to the `coin_packs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `stripe_product_id` to the `coin_packs` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "coin_packs" ADD COLUMN     "stripe_price_id" TEXT NOT NULL,
ADD COLUMN     "stripe_product_id" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "coin_packs_stripe_product_id_key" ON "coin_packs"("stripe_product_id");

-- CreateIndex
CREATE UNIQUE INDEX "coin_packs_stripe_price_id_key" ON "coin_packs"("stripe_price_id");
