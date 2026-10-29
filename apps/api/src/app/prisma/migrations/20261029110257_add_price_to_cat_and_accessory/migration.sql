/*
  Warnings:

  - Added the required column `price` to the `accessories` table without a default value. This is not possible if the table is not empty.
  - Added the required column `price` to the `cats` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "accessories"
ADD COLUMN "price" INTEGER NOT NULL DEFAULT 0;


ALTER TABLE "accessories" ALTER COLUMN "price" DROP DEFAULT;

-- AlterTable
ALTER TABLE "cats"
ADD COLUMN "price" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "cats" ALTER COLUMN "price" DROP DEFAULT;