/*
  Warnings:

  - Made the column `workout_plan_id` on table `workout_sessions` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "workout_sessions" DROP CONSTRAINT "workout_sessions_workout_plan_id_fkey";

-- AlterTable
ALTER TABLE "workout_sessions" ALTER COLUMN "workout_plan_id" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "workout_sessions" ADD CONSTRAINT "workout_sessions_workout_plan_id_fkey" FOREIGN KEY ("workout_plan_id") REFERENCES "workout_plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
