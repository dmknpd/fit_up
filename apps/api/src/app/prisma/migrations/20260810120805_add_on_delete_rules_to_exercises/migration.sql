-- DropForeignKey
ALTER TABLE "exercise_muscle_groups" DROP CONSTRAINT "exercise_muscle_groups_exercise_id_fkey";

-- DropForeignKey
ALTER TABLE "exercise_muscle_groups" DROP CONSTRAINT "exercise_muscle_groups_muscle_group_id_fkey";

-- DropForeignKey
ALTER TABLE "user_body_metrics" DROP CONSTRAINT "user_body_metrics_user_id_fkey";

-- AddForeignKey
ALTER TABLE "exercise_muscle_groups" ADD CONSTRAINT "exercise_muscle_groups_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "exercises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercise_muscle_groups" ADD CONSTRAINT "exercise_muscle_groups_muscle_group_id_fkey" FOREIGN KEY ("muscle_group_id") REFERENCES "muscle_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_body_metrics" ADD CONSTRAINT "user_body_metrics_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
