-- CreateTable
CREATE TABLE "event_item" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" "publish_status" NOT NULL DEFAULT 'draft',
    "seo_title" TEXT NOT NULL,
    "content" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "event_item_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "event_item_slug_key" ON "event_item"("slug");

-- CreateIndex
CREATE INDEX "event_item_status_idx" ON "event_item"("status");
