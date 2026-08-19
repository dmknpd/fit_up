/*
  Warnings:

  - You are about to drop the column `icon_path` on the `exercises` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "exercises" DROP COLUMN "icon_path",
ADD COLUMN     "image_path" TEXT;
