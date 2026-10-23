/*
  Warnings:

  - You are about to drop the column `stripe_price_id` on the `coin_packs` table. All the data in the column will be lost.
  - You are about to drop the column `stripe_product_id` on the `coin_packs` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "coin_packs_stripe_price_id_key";

-- DropIndex
DROP INDEX "coin_packs_stripe_product_id_key";

-- AlterTable
ALTER TABLE "coin_packs" DROP COLUMN "stripe_price_id",
DROP COLUMN "stripe_product_id";

-- AlterTable
ALTER TABLE "payments" ALTER COLUMN "provider_payment_id" DROP NOT NULL,
ALTER COLUMN "checkout_url" DROP NOT NULL;
