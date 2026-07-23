import { PrismaClient } from "@prisma/client";
import { RepositorioConfiguracion } from "@/modules/configuracion/repositorio";
import { ServicioConfiguracion } from "@/modules/configuracion/servicio";

// Un solo cliente de Prisma para todo el módulo — evitar abrir una conexión
// nueva por request, que en desarrollo con recarga en caliente puede agotar
// el pool de conexiones de Postgres.
let prismaGlobal: PrismaClient | undefined;

function obtenerPrisma(): PrismaClient {
  if (!prismaGlobal) {
    prismaGlobal = new PrismaClient();
  }
  return prismaGlobal;
}

export function crearServicioConfiguracion(): ServicioConfiguracion {
  const repositorio = new RepositorioConfiguracion(obtenerPrisma());
  return new ServicioConfiguracion(repositorio);
}

export { ServicioConfiguracion } from "@/modules/configuracion/servicio";
export { RepositorioConfiguracion } from "@/modules/configuracion/repositorio";
