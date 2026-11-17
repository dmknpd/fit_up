-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "AuditEntity" ADD VALUE 'exercise';
ALTER TYPE "AuditEntity" ADD VALUE 'exercise_type';
ALTER TYPE "AuditEntity" ADD VALUE 'muscle_group';
ALTER TYPE "AuditEntity" ADD VALUE 'equipment';
ALTER TYPE "AuditEntity" ADD VALUE 'workout_plan';
ALTER TYPE "AuditEntity" ADD VALUE 'quest';
ALTER TYPE "AuditEntity" ADD VALUE 'quest_slot';
ALTER TYPE "AuditEntity" ADD VALUE 'location';
ALTER TYPE "AuditEntity" ADD VALUE 'xp_level';
ALTER TYPE "AuditEntity" ADD VALUE 'wheel_segment';
ALTER TYPE "AuditEntity" ADD VALUE 'cat';
ALTER TYPE "AuditEntity" ADD VALUE 'accessory';
