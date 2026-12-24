-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('pendiente', 'preparando', 'enviado', 'entregado', 'cancelado');

-- CreateTable
CREATE TABLE "orders" (
    "number" SERIAL NOT NULL,
    "customer" TEXT NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'pendiente',
    "total" DECIMAL(10,2) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("number")
);

-- CreateIndex
CREATE INDEX "orders_status_created_at_idx" ON "orders"("status", "created_at");
