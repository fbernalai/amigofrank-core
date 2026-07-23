/**
 * Forma pública de la Configuración tal como la consumen los módulos
 * y el frontend. Se define aquí (no solo en Prisma) para que módulos
 * futuros importen este tipo sin acoplarse directamente al cliente de Prisma.
 */
export interface Configuracion {
  id: string;
  nombreNegocio: string;
  telefonoWhatsapp: string;
  direccion: string | null;
  plazoAbandonoDias: number;
  diasRetencionContrasenas: number;
  anticipoPorcentajeDefecto: number;
  garantiaDiasDefecto: number;
  textoAutorizacionPruebas: string;
  textoAutorizacionRespaldo: string;
  creadoEn: Date;
  actualizadoEn: Date;
}
