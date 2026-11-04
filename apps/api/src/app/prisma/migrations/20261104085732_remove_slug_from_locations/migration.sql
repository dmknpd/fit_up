/*
  Warnings:

  - You are about to drop the column `slug` on the `locations` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "locations_slug_key";

-- AlterTable
ALTER TABLE "locations" DROP COLUMN "slug";
