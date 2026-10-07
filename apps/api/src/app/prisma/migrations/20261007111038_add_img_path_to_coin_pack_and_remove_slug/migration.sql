/*
  Warnings:

  - You are about to drop the column `slug` on the `coin_packs` table. All the data in the column will be lost.
  - Added the required column `img_path` to the `coin_packs` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "coin_packs_slug_key";

-- AlterTable
ALTER TABLE "coin_packs" DROP COLUMN "slug",
ADD COLUMN     "img_path" TEXT NOT NULL;
