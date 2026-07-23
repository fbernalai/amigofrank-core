import type { PrismaClient } from "@prisma/client";
import type { Configuracion } from "@/shared/tipos/configuracion";
import type { ActualizarConfiguracionInput } from "@/core/configuracion/validaciones";

/**
 * Contrato mínimo que el servicio necesita del acceso a datos. Existe para
 * poder probar `ServicioConfiguracion` con un doble de prueba en memoria,
 * sin levantar una base de datos real (Fase 3, Entregable 14).
 */
export interface PuertoRepositorioConfiguracion {
  obtener(): Promise<Configuracion>;
  actualizar(cambios: ActualizarConfiguracionInput): Promise<Configuracion>;
}

/**
 * Acceso a datos de Configuración. Es una tabla de una sola fila por diseño
 * (Fase 3, Entregable 1), así que este repositorio no expone "listar" ni
 * "crear muchos" — solo obtener y actualizar el único registro.
 */
export class RepositorioConfiguracion implements PuertoRepositorioConfiguracion {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Devuelve la única fila de configuración. Si por alguna razón todavía
   * no existe (base de datos recién creada, sin seed ejecutado), la crea
   * con los valores por defecto en vez de lanzar un error — así ningún
   * módulo que dependa de Configuración se rompe por un olvido de seed.
   */
  async obtener(): Promise<Configuracion> {
    const existente = await this.prisma.configuracion.findFirst();
    if (existente) return existente;

    return this.prisma.configuracion.create({
      data: valoresPorDefecto(),
    });
  }

  async actualizar(cambios: ActualizarConfiguracionInput): Promise<Configuracion> {
    const actual = await this.obtener();
    return this.prisma.configuracion.update({
      where: { id: actual.id },
      data: cambios,
    });
  }
}

/**
 * Valores por defecto usados tanto por el seed inicial (seed.ts) como por
 * la creación de emergencia en obtener(), para no duplicar estos números
 * en dos lugares distintos.
 */
export function valoresPorDefecto(): Omit<Configuracion, "id" | "creadoEn" | "actualizadoEn"> {
  return {
    nombreNegocio: "AmigoFrank",
    telefonoWhatsapp: "",
    direccion: null,
    plazoAbandonoDias: 60,
    diasRetencionContrasenas: 30,
    anticipoPorcentajeDefecto: 50,
    garantiaDiasDefecto: 30,
    textoAutorizacionPruebas:
      "Autorizo a AmigoFrank a encender y probar mi equipo como parte del diagnóstico y/o reparación.",
    textoAutorizacionRespaldo:
      "Entiendo que el proceso solicitado puede implicar pérdida de información y autorizo continuar bajo mi responsabilidad.",
  };
}
