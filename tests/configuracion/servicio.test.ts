import { describe, it, expect, beforeEach } from "vitest";
import { ServicioConfiguracion } from "@/modules/configuracion/servicio";
import type { PuertoRepositorioConfiguracion } from "@/modules/configuracion/repositorio";
import { valoresPorDefecto } from "@/modules/configuracion/repositorio";
import type { Configuracion } from "@/shared/tipos/configuracion";
import type { ActualizarConfiguracionInput } from "@/core/configuracion/validaciones";

/** Doble de prueba en memoria: mismo contrato que el repositorio real, sin base de datos. */
class RepositorioConfiguracionEnMemoria implements PuertoRepositorioConfiguracion {
  private fila: Configuracion;

  constructor() {
    this.fila = {
      id: "config-1",
      creadoEn: new Date("2026-01-01"),
      actualizadoEn: new Date("2026-01-01"),
      ...valoresPorDefecto(),
    };
  }

  async obtener(): Promise<Configuracion> {
    return this.fila;
  }

  async actualizar(cambios: ActualizarConfiguracionInput): Promise<Configuracion> {
    const cambiosDefinidos = Object.fromEntries(
      Object.entries(cambios).filter(([, valor]) => valor !== undefined),
    );
    this.fila = { ...this.fila, ...cambiosDefinidos, actualizadoEn: new Date() } as Configuracion;
    return this.fila;
  }
}

describe("ServicioConfiguracion", () => {
  let repositorio: RepositorioConfiguracionEnMemoria;
  let servicio: ServicioConfiguracion;

  beforeEach(() => {
    repositorio = new RepositorioConfiguracionEnMemoria();
    servicio = new ServicioConfiguracion(repositorio);
  });

  it("caso feliz: obtiene la configuración con los valores por defecto", async () => {
    const configuracion = await servicio.obtenerConfiguracion();
    expect(configuracion.nombreNegocio).toBe("AmigoFrank");
    expect(configuracion.plazoAbandonoDias).toBe(60);
  });

  it("caso feliz: actualiza un campo válido", async () => {
    const resultado = await servicio.actualizarConfiguracion({ plazoAbandonoDias: 45 });
    expect(resultado.exito).toBe(true);
    if (resultado.exito) {
      expect(resultado.configuracion.plazoAbandonoDias).toBe(45);
    }
  });

  it("caso de error: no actualiza nada si una regla de negocio falla", async () => {
    const resultado = await servicio.actualizarConfiguracion({ plazoAbandonoDias: -10 });
    expect(resultado.exito).toBe(false);
    if (!resultado.exito) {
      expect(resultado.errores[0]?.campo).toBe("plazoAbandonoDias");
    }

    // Confirma que el estado no cambió tras el intento fallido.
    const configuracionActual = await servicio.obtenerConfiguracion();
    expect(configuracionActual.plazoAbandonoDias).toBe(60);
  });

  it("caso límite: PATCH vacío no cambia nada y no falla", async () => {
    const resultado = await servicio.actualizarConfiguracion({});
    expect(resultado.exito).toBe(true);
  });
});
