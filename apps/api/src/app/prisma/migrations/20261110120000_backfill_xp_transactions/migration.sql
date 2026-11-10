-- Backfill the XP ledger from the existing sources.
-- Both statements are idempotent thanks to the unique indexes on
-- workout_session_id / user_quest_id.

-- Workout sessions: XP is granted when the session is closed
INSERT INTO "xp_transactions" ("id", "user_id", "amount", "type", "workout_session_id", "created_at")
SELECT gen_random_uuid(), "user_id", "xp_awarded", 'workout_session', "id", "ended_at"
FROM "workout_sessions"
WHERE "ended_at" IS NOT NULL AND "xp_awarded" > 0
ON CONFLICT ("workout_session_id") DO NOTHING;

-- Quests: XP is granted when the quest is completed
INSERT INTO "xp_transactions" ("id", "user_id", "amount", "type", "user_quest_id", "created_at")
SELECT gen_random_uuid(), "user_id", "xp_awarded", 'quest', "id", "completed_at"
FROM "user_quests"
WHERE "completed_at" IS NOT NULL AND "xp_awarded" > 0
ON CONFLICT ("user_quest_id") DO NOTHING;
