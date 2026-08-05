/*
  Warnings:

  - Added the required column `sex` to the `user_profiles` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Sex" AS ENUM ('male', 'female');

-- AlterTable
ALTER TABLE "user_profiles" ADD COLUMN     "sex" "Sex" NOT NULL;

-- CreateTable
CREATE TABLE "user_body_metrics" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "weight_kg" INTEGER NOT NULL,
    "waist_cm" DOUBLE PRECISION,
    "neck_cm" DOUBLE PRECISION,
    "hip_cm" DOUBLE PRECISION,
    "body_fat_percent" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_body_metrics_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "user_body_metrics_user_id_created_at_idx" ON "user_body_metrics"("user_id", "created_at");

-- AddForeignKey
ALTER TABLE "user_body_metrics" ADD CONSTRAINT "user_body_metrics_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
