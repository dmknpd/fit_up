/*
  Warnings:

  - You are about to drop the `exercise_muscle_groups` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "exercise_muscle_groups" DROP CONSTRAINT "exercise_muscle_groups_exercise_id_fkey";

-- DropForeignKey
ALTER TABLE "exercise_muscle_groups" DROP CONSTRAINT "exercise_muscle_groups_muscle_group_id_fkey";

-- DropTable
DROP TABLE "exercise_muscle_groups";

-- CreateTable
CREATE TABLE "_ExerciseToMuscleGroup" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_ExerciseToMuscleGroup_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_ExerciseToMuscleGroup_B_index" ON "_ExerciseToMuscleGroup"("B");

-- AddForeignKey
ALTER TABLE "_ExerciseToMuscleGroup" ADD CONSTRAINT "_ExerciseToMuscleGroup_A_fkey" FOREIGN KEY ("A") REFERENCES "exercises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ExerciseToMuscleGroup" ADD CONSTRAINT "_ExerciseToMuscleGroup_B_fkey" FOREIGN KEY ("B") REFERENCES "muscle_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;
