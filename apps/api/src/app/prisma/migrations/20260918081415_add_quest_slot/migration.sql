/*
  Warnings:

  - A unique constraint covering the columns `[user_id,slot_id]` on the table `user_quests` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slot_id` to the `user_quests` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "user_quests" ADD COLUMN     "slot_id" UUID NOT NULL;

-- CreateTable
CREATE TABLE "quest_slots" (
    "id" UUID NOT NULL,
    "type" "QuestType" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "quest_slots_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_quests_user_id_slot_id_key" ON "user_quests"("user_id", "slot_id") WHERE (completed_at IS NULL);

-- AddForeignKey
ALTER TABLE "user_quests" ADD CONSTRAINT "user_quests_slot_id_fkey" FOREIGN KEY ("slot_id") REFERENCES "quest_slots"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
