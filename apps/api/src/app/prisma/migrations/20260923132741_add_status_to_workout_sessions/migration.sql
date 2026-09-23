-- CreateEnum
CREATE TYPE "WorkoutSessionStatus" AS ENUM ('active', 'completed', 'partial', 'aborted');

-- AlterTable
ALTER TABLE "workout_sessions" ADD COLUMN     "status" "WorkoutSessionStatus" NOT NULL DEFAULT 'active';
