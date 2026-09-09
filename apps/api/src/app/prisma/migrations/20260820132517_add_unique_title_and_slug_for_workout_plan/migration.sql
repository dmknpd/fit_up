/*
  Warnings:

  - A unique constraint covering the columns `[title]` on the table `workout_plans` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[slug]` on the table `workout_plans` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `workout_plans` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "workout_plans" ADD COLUMN     "slug" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "workout_plans_title_key" ON "workout_plans"("title");

-- CreateIndex
CREATE UNIQUE INDEX "workout_plans_slug_key" ON "workout_plans"("slug");
