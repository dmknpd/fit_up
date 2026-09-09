/*
  Warnings:

  - You are about to alter the column `weight_kg` on the `user_body_metrics` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(5,2)`.

*/
-- AlterTable
ALTER TABLE "user_body_metrics" ALTER COLUMN "weight_kg" SET DATA TYPE DECIMAL(5,2);
