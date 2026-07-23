import type { PuertoRepositorioConfiguracion } from "@/modules/configuracion/repositorio";
import type { Configuracion } from "@/shared/tipos/configuracion";
import {
  validarActualizacionConfiguracion,
  type ActualizarConfiguracionInput,
  type ErrorValidacion,
} from "@/core/configuracion/validaciones";

/** Resultado que distingue éxito de error de validación, sin usar excepciones para el flujo esperado de negocio. */
export type ResultadoActualizacion =
  { exito: true; configuracion: Configuracion } | { exito: false; errores: ErrorValidacion[] };

export class ServicioConfiguracion {
  constructor(private readonly repositorio: PuertoRepositorioConfiguracion) {}

  async obtenerConfiguracion(): Promise<Configuracion> {
    return this.repositorio.obtener();
  }

  async actualizarConfiguracion(
    input: ActualizarConfiguracionInput,
  ): Promise<ResultadoActualizacion> {
    const errores = validarActualizacionConfiguracion(input);
    if (errores.length > 0) {
      return { exito: false, errores };
    }

    const configuracion = await this.repositorio.actualizar(input);
    return { exito: true, configuracion };
  }
}
