-- CreateEnum
CREATE TYPE "TipoCliente" AS ENUM ('persona_fisica', 'persona_moral');

-- CreateTable
CREATE TABLE "clientes" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "correo" TEXT,
    "direccion" TEXT,
    "razonSocial" TEXT,
    "rfc" TEXT,
    "tipoCliente" "TipoCliente" NOT NULL DEFAULT 'persona_fisica',
    "aceptaWhatsApp" BOOLEAN NOT NULL DEFAULT true,
    "referidoPor" TEXT,
    "notas" TEXT,
    "observacionesInternas" TEXT,
    "fechaUltimoServicio" TIMESTAMP(3),
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoPor" TEXT,
    "actualizadoPor" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "clientes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "clientes_telefono_key" ON "clientes"("telefono");
