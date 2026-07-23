import type { ServicioConfiguracion } from "@/modules/configuracion/servicio";
import { esquemaActualizarConfiguracion } from "@/modules/configuracion/schema";

/**
 * Respuesta genérica de un handler, independiente de Next.js, para poder
 * probar la lógica HTTP sin necesitar un request/response real de framework
 * (Fase 3, Entregable 14 — casos de prueba aislados por módulo).
 */
export interface RespuestaHttp<T> {
  status: number;
  cuerpo: T;
}

export async function manejarGetConfiguracion(
  servicio: ServicioConfiguracion,
): Promise<RespuestaHttp<unknown>> {
  const configuracion = await servicio.obtenerConfiguracion();
  return { status: 200, cuerpo: configuracion };
}

export async function manejarPatchConfiguracion(
  servicio: ServicioConfiguracion,
  body: unknown,
): Promise<RespuestaHttp<unknown>> {
  const formaValida = esquemaActualizarConfiguracion.safeParse(body);
  if (!formaValida.success) {
    return {
      status: 422,
      cuerpo: {
        errores: formaValida.error.issues.map((problema) => ({
          campo: problema.path.join(".") || "body",
          motivo: problema.message,
        })),
      },
    };
  }

  const resultado = await servicio.actualizarConfiguracion(formaValida.data);

  if (!resultado.exito) {
    return { status: 422, cuerpo: { errores: resultado.errores } };
  }

  return { status: 200, cuerpo: resultado.configuracion };
}
