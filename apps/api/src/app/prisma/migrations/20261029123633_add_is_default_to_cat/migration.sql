/*
  Warnings:

  - A unique constraint covering the columns `[is_default]` on the table `cats` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "cats" ADD COLUMN     "is_default" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE UNIQUE INDEX "cats_is_default_key" ON "cats"("is_default") WHERE (is_default);


-- Insert default cat
INSERT INTO "cats" (
  "id",
  "name",
  "img_path",
  "price",
  "is_default",
  "created_at",
  "updated_at"
)
VALUES (
  '00000000-0000-4000-8000-000000000001',
  'theodore',
  'character/cats/default.png',
  0,
  true,
  NOW(),
  NOW()
);