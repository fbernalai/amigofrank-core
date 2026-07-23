import { z } from "zod";

/**
 * Valida la FORMA y el TIPO del body que llega por HTTP (¿es un string donde
 * se espera un string? ¿un número donde se espera un número?).
 *
 * Esto es distinto de `validarActualizacionConfiguracion` en
 * `core/configuracion/validaciones.ts`, que valida REGLAS DE NEGOCIO (¿el
 * plazo es positivo? ¿el porcentaje está en rango?). Las dos capas existen
 * a propósito: zod protege contra un body mal formado antes de que la
 * lógica de negocio siquiera se ejecute.
 */
export const esquemaActualizarConfiguracion = z
  .object({
    nombreNegocio: z.string().min(1).optional(),
    telefonoWhatsapp: z.string().optional(),
    direccion: z.string().nullable().optional(),
    plazoAbandonoDias: z.number().int().optional(),
    diasRetencionContrasenas: z.number().int().optional(),
    anticipoPorcentajeDefecto: z.number().int().optional(),
    garantiaDiasDefecto: z.number().int().optional(),
    textoAutorizacionPruebas: z.string().optional(),
    textoAutorizacionRespaldo: z.string().optional(),
  })
  .strict();

export type EntradaActualizarConfiguracion = z.infer<typeof esquemaActualizarConfiguracion>;
