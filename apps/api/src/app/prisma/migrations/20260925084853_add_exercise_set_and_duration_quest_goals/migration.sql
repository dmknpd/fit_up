-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "QuestGoal" ADD VALUE 'exercise_sets_count';
ALTER TYPE "QuestGoal" ADD VALUE 'exercise_duration_count';

-- AlterTable
ALTER TABLE "quests" ADD COLUMN     "exercise_id" UUID;

-- AddForeignKey
ALTER TABLE "quests" ADD CONSTRAINT "quests_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "exercises"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
