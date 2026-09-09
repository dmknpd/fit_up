/*
  Warnings:

  - Added the required column `updated_at` to the `workout_plans` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "workout_plans" ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;
