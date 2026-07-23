import { PrismaClient } from "@prisma/client";
import { valoresPorDefecto } from "@/modules/configuracion/repositorio";

/**
 * Crea el registro único de Configuración si todavía no existe.
 * Se ejecuta una vez al preparar un ambiente nuevo (desarrollo, o el primer
 * arranque en producción). Es idempotente: correrlo dos veces no duplica
 * la fila.
 */
export async function sembrarConfiguracion(prisma: PrismaClient): Promise<void> {
  const existente = await prisma.configuracion.findFirst();
  if (existente) {
    return;
  }

  await prisma.configuracion.create({
    data: valoresPorDefecto(),
  });
}

// Permite ejecutar `tsx src/modules/configuracion/seed.ts` directamente.
if (require.main === module) {
  const prisma = new PrismaClient();
  sembrarConfiguracion(prisma)
    .then(() => prisma.$disconnect())
    .catch(async (error: unknown) => {
      // eslint-disable-next-line no-console
      console.error("Error al sembrar configuración:", error);
      await prisma.$disconnect();
      process.exitCode = 1;
    });
}
