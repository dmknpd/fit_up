/*
  Warnings:

  - You are about to drop the column `actual_rest_seconds` on the `workout_session_logs` table. All the data in the column will be lost.
  - You are about to drop the column `sets` on the `workout_session_logs` table. All the data in the column will be lost.
  - You are about to alter the column `weight` on the `workout_session_logs` table. The data in that column could be lost. The data in that column will be cast from `Decimal(65,30)` to `Decimal(6,2)`.
  - A unique constraint covering the columns `[workout_session_id,exercise_id,set_number]` on the table `workout_session_logs` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `set_number` to the `workout_session_logs` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "workout_session_logs" DROP COLUMN "actual_rest_seconds",
DROP COLUMN "sets",
ADD COLUMN     "rest_seconds" INTEGER,
ADD COLUMN     "set_number" INTEGER NOT NULL,
ALTER COLUMN "weight" SET DATA TYPE DECIMAL(6,2);

-- CreateIndex
CREATE INDEX "workout_session_logs_workout_session_id_exercise_id_idx" ON "workout_session_logs"("workout_session_id", "exercise_id");

-- CreateIndex
CREATE UNIQUE INDEX "workout_session_logs_workout_session_id_exercise_id_set_num_key" ON "workout_session_logs"("workout_session_id", "exercise_id", "set_number");
