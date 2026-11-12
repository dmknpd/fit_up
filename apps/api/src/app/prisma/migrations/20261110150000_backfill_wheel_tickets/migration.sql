-- Grants wheel tickets for the levels the users have already reached.
-- One ticket per level, starting from level 2 (level 1 is the starting level).

WITH "user_xp" AS (
    SELECT
        p."id" AS "user_id",
        COALESCE(SUM(t."amount"), 0) AS "total_xp"
    FROM "user_profiles" p
    LEFT JOIN "xp_transactions" t ON t."user_id" = p."id"
    GROUP BY p."id"
),
"user_level" AS (
    SELECT
        x."user_id",
        COALESCE(
            MAX(l."level"),
            (SELECT MIN("level") FROM "xp_levels")
        ) AS "level"
    FROM "user_xp" x
    LEFT JOIN "xp_levels" l ON l."xp_required" <= x."total_xp"
    GROUP BY x."user_id"
)
INSERT INTO "wheel_tickets" ("id", "user_id", "level", "created_at")
SELECT gen_random_uuid(), ul."user_id", l."level", CURRENT_TIMESTAMP
FROM "user_level" ul
JOIN "xp_levels" l ON l."level" BETWEEN 2 AND ul."level"
ON CONFLICT ("user_id", "level") DO NOTHING;
