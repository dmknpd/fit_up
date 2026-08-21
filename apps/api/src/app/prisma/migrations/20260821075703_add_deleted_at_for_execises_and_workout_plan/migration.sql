/*
  Warnings:

  - A unique constraint covering the columns `[name]` on the table `exercises` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[slug]` on the table `exercises` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[title]` on the table `workout_plans` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[slug]` on the table `workout_plans` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "exercises_name_key";

-- DropIndex
DROP INDEX "exercises_slug_key";

-- DropIndex
DROP INDEX "workout_plans_slug_key";

-- DropIndex
DROP INDEX "workout_plans_title_key";

-- AlterTable
ALTER TABLE "exercises" ADD COLUMN     "deleted_at" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "workout_plans" ADD COLUMN     "deleted_at" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "exercises_name_key" ON "exercises"("name") WHERE (deleted_at IS NULL);

-- CreateIndex
CREATE UNIQUE INDEX "exercises_slug_key" ON "exercises"("slug") WHERE (deleted_at IS NULL);

-- CreateIndex
CREATE UNIQUE INDEX "workout_plans_title_key" ON "workout_plans"("title") WHERE (deleted_at IS NULL);

-- CreateIndex
CREATE UNIQUE INDEX "workout_plans_slug_key" ON "workout_plans"("slug") WHERE (deleted_at IS NULL);
