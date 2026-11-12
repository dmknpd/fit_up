/*
  Warnings:

  - You are about to drop the column `xp_awarded` on the `user_quests` table. All the data in the column will be lost.
  - You are about to drop the column `xp_awarded` on the `workout_sessions` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "user_quests" DROP COLUMN "xp_awarded";

-- AlterTable
ALTER TABLE "workout_sessions" DROP COLUMN "xp_awarded";

