import { describe, it, expect } from "vitest";
import { manejarGetConfiguracion, manejarPatchConfiguracion } from "@/modules/configuracion/rutas";
import { ServicioConfiguracion } from "@/modules/configuracion/servicio";
import type { PuertoRepositorioConfiguracion } from "@/modules/configuracion/repositorio";
import { valoresPorDefecto } from "@/modules/configuracion/repositorio";
import type { Configuracion } from "@/shared/tipos/configuracion";
import type { ActualizarConfiguracionInput } from "@/core/configuracion/validaciones";

class RepositorioEnMemoria implements PuertoRepositorioConfiguracion {
  fila: Configuracion = {
    id: "config-1",
    creadoEn: new Date("2026-01-01"),
    actualizadoEn: new Date("2026-01-01"),
    ...valoresPorDefecto(),
  };

  async obtener(): Promise<Configuracion> {
    return this.fila;
  }

  async actualizar(cambios: ActualizarConfiguracionInput): Promise<Configuracion> {
    const cambiosDefinidos = Object.fromEntries(
      Object.entries(cambios).filter(([, valor]) => valor !== undefined),
    );
    this.fila = { ...this.fila, ...cambiosDefinidos } as Configuracion;
    return this.fila;
  }
}

describe("manejarGetConfiguracion", () => {
  it("caso feliz: responde 200 con la configuración", async () => {
    const servicio = new ServicioConfiguracion(new RepositorioEnMemoria());
    const respuesta = await manejarGetConfiguracion(servicio);
    expect(respuesta.status).toBe(200);
  });
});

describe("manejarPatchConfiguracion", () => {
  it("caso feliz: responde 200 cuando el body es válido", async () => {
    const servicio = new ServicioConfiguracion(new RepositorioEnMemoria());
    const respuesta = await manejarPatchConfiguracion(servicio, { plazoAbandonoDias: 30 });
    expect(respuesta.status).toBe(200);
  });

  it("caso de error: responde 422 si el body no tiene la forma esperada (campo desconocido)", async () => {
    const servicio = new ServicioConfiguracion(new RepositorioEnMemoria());
    const respuesta = await manejarPatchConfiguracion(servicio, { campoQueNoExiste: 1 });
    expect(respuesta.status).toBe(422);
  });

  it("caso de error: responde 422 si el body no es un objeto", async () => {
    const servicio = new ServicioConfiguracion(new RepositorioEnMemoria());
    const respuesta = await manejarPatchConfiguracion(servicio, "esto no es un objeto");
    expect(respuesta.status).toBe(422);
  });

  it("caso límite: responde 422 si la forma es correcta pero la regla de negocio falla", async () => {
    const servicio = new ServicioConfiguracion(new RepositorioEnMemoria());
    const respuesta = await manejarPatchConfiguracion(servicio, { anticipoPorcentajeDefecto: 500 });
    expect(respuesta.status).toBe(422);
  });
});
