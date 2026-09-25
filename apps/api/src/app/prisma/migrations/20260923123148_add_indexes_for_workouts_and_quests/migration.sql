/*
  Warnings:

  - A unique constraint covering the columns `[user_id]` on the table `workout_sessions` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "workout_session_logs_workout_session_id_exercise_id_idx";

-- CreateIndex
CREATE INDEX "user_quests_user_id_expires_at_idx" ON "user_quests"("user_id", "expires_at");

-- CreateIndex
CREATE INDEX "workout_session_logs_exercise_id_logged_at_idx" ON "workout_session_logs"("exercise_id", "logged_at");

-- CreateIndex
CREATE INDEX "workout_sessions_user_id_started_at_idx" ON "workout_sessions"("user_id", "started_at");

-- CreateIndex
CREATE INDEX "workout_sessions_user_id_ended_at_idx" ON "workout_sessions"("user_id", "ended_at");

-- CreateIndex
CREATE UNIQUE INDEX "workout_sessions_user_id_key" ON "workout_sessions"("user_id") WHERE (ended_at IS NULL);
