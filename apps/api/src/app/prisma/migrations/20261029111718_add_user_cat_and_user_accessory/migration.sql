-- CreateTable
CREATE TABLE "user_cats" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "cat_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_cats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_accessories" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "accessory_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_accessories_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "user_cats_cat_id_idx" ON "user_cats"("cat_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_cats_user_id_cat_id_key" ON "user_cats"("user_id", "cat_id");

-- CreateIndex
CREATE INDEX "user_accessories_accessory_id_idx" ON "user_accessories"("accessory_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_accessories_user_id_accessory_id_key" ON "user_accessories"("user_id", "accessory_id");

-- AddForeignKey
ALTER TABLE "user_cats" ADD CONSTRAINT "user_cats_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_cats" ADD CONSTRAINT "user_cats_cat_id_fkey" FOREIGN KEY ("cat_id") REFERENCES "cats"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_accessories" ADD CONSTRAINT "user_accessories_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_accessories" ADD CONSTRAINT "user_accessories_accessory_id_fkey" FOREIGN KEY ("accessory_id") REFERENCES "accessories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
