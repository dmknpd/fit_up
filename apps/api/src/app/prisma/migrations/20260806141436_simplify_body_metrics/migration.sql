/*
  Warnings:

  - You are about to drop the column `body_fat_percent` on the `user_body_metrics` table. All the data in the column will be lost.
  - You are about to drop the column `hip_cm` on the `user_body_metrics` table. All the data in the column will be lost.
  - You are about to drop the column `neck_cm` on the `user_body_metrics` table. All the data in the column will be lost.
  - You are about to drop the column `waist_cm` on the `user_body_metrics` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "user_body_metrics" DROP COLUMN "body_fat_percent",
DROP COLUMN "hip_cm",
DROP COLUMN "neck_cm",
DROP COLUMN "waist_cm";
