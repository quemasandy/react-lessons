-- Migración inicial generada por `prisma migrate dev` a partir de prisma/schema.prisma.

-- Crea el tipo ENUM con los estados posibles de un pedido.
CREATE TYPE "OrderStatus" AS ENUM ('pendiente', 'preparando', 'enviado', 'entregado', 'cancelado');

-- Crea la tabla de pedidos.
CREATE TABLE "orders" (
    -- Número correlativo; SERIAL crea una secuencia que lo incrementa solo.
    "number" SERIAL NOT NULL,
    -- Nombre del cliente, obligatorio.
    "customer" TEXT NOT NULL,
    -- Estado con el tipo ENUM de arriba; empieza pendiente.
    "status" "OrderStatus" NOT NULL DEFAULT 'pendiente',
    -- Dinero exacto con 10 dígitos en total y 2 decimales.
    "total" DECIMAL(10,2) NOT NULL,
    -- Fecha de creación con zona horaria y milisegundos; por defecto, ahora.
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Clave primaria sobre el número.
    CONSTRAINT "orders_pkey" PRIMARY KEY ("number")
-- Cierre de la tabla.
);

-- Índice para filtrar por estado y ordenar por fecha, la consulta más común del panel.
CREATE INDEX "orders_status_created_at_idx" ON "orders"("status", "created_at");
