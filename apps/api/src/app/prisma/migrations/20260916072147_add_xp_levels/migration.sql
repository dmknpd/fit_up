-- CreateTable
CREATE TABLE "xp_levels" (
    "level" INTEGER NOT NULL,
    "xp_required" INTEGER NOT NULL,

    CONSTRAINT "xp_levels_pkey" PRIMARY KEY ("level")
);

-- SeedLevels
INSERT INTO "xp_levels" ("level", "xp_required") VALUES
  (1, 0),
  (2, 100),
  (3, 300),
  (4, 500),
  (5, 800),
  (6, 1100),
  (7, 1500),
  (8, 1900),
  (9, 2300),
  (10, 2700),
  (11, 3200),
  (12, 3600),
  (13, 4200),
  (14, 4700),
  (15, 5200),
  (16, 5800),
  (17, 6400),
  (18, 7000),
  (19, 7600),
  (20, 8300);
