-- Migración inicial del Módulo 1 (Configuración)
-- Generada a partir de prisma/schema.prisma

CREATE TABLE "configuracion" (
    "id" TEXT NOT NULL,
    "nombreNegocio" TEXT NOT NULL,
    "telefonoWhatsapp" TEXT NOT NULL,
    "direccion" TEXT,
    "plazoAbandonoDias" INTEGER NOT NULL DEFAULT 60,
    "diasRetencionContrasenas" INTEGER NOT NULL DEFAULT 30,
    "anticipoPorcentajeDefecto" INTEGER NOT NULL DEFAULT 50,
    "garantiaDiasDefecto" INTEGER NOT NULL DEFAULT 30,
    "textoAutorizacionPruebas" TEXT NOT NULL,
    "textoAutorizacionRespaldo" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "configuracion_pkey" PRIMARY KEY ("id")
);
