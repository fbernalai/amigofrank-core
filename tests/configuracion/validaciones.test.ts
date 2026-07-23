import { describe, it, expect } from "vitest";
import {
  validarPlazoEnDias,
  validarPorcentajeAnticipo,
  validarTelefonoWhatsapp,
  validarTextoLegal,
  validarActualizacionConfiguracion,
} from "@/core/configuracion/validaciones";

describe("validarPlazoEnDias", () => {
  it("caso feliz: acepta un entero positivo", () => {
    expect(validarPlazoEnDias(60, "plazoAbandonoDias")).toBeNull();
  });

  it("caso límite: rechaza exactamente 0", () => {
    expect(validarPlazoEnDias(0, "plazoAbandonoDias")).not.toBeNull();
  });

  it("caso de error: rechaza negativos", () => {
    expect(validarPlazoEnDias(-5, "plazoAbandonoDias")).not.toBeNull();
  });

  it("caso de error: rechaza no enteros", () => {
    expect(validarPlazoEnDias(3.5, "plazoAbandonoDias")).not.toBeNull();
  });
});

describe("validarPorcentajeAnticipo", () => {
  it("caso feliz: acepta 50", () => {
    expect(validarPorcentajeAnticipo(50)).toBeNull();
  });

  it("caso límite: acepta el mínimo (1) y el máximo (100)", () => {
    expect(validarPorcentajeAnticipo(1)).toBeNull();
    expect(validarPorcentajeAnticipo(100)).toBeNull();
  });

  it("caso de error: rechaza 0 y 101", () => {
    expect(validarPorcentajeAnticipo(0)).not.toBeNull();
    expect(validarPorcentajeAnticipo(101)).not.toBeNull();
  });
});

describe("validarTelefonoWhatsapp", () => {
  it("caso feliz: acepta 10 dígitos", () => {
    expect(validarTelefonoWhatsapp("5512345678")).toBeNull();
  });

  it("caso de error: rechaza letras o símbolos", () => {
    expect(validarTelefonoWhatsapp("55-1234-5678")).not.toBeNull();
  });

  it("caso límite: rechaza 9 dígitos (por debajo del mínimo)", () => {
    expect(validarTelefonoWhatsapp("551234567")).not.toBeNull();
  });
});

describe("validarTextoLegal", () => {
  it("caso de error: rechaza texto vacío o solo espacios", () => {
    expect(validarTextoLegal("   ", "textoAutorizacionPruebas")).not.toBeNull();
  });

  it("caso feliz: acepta texto con contenido", () => {
    expect(
      validarTextoLegal("Autorizo la prueba del equipo.", "textoAutorizacionPruebas"),
    ).toBeNull();
  });
});

describe("validarActualizacionConfiguracion", () => {
  it("caso feliz: objeto vacío no produce errores (PATCH parcial válido)", () => {
    expect(validarActualizacionConfiguracion({})).toHaveLength(0);
  });

  it("caso feliz: varios campos válidos a la vez", () => {
    const errores = validarActualizacionConfiguracion({
      nombreNegocio: "AmigoFrank",
      plazoAbandonoDias: 45,
      anticipoPorcentajeDefecto: 50,
    });
    expect(errores).toHaveLength(0);
  });

  it("caso límite: garantiaDiasDefecto en 0 es válido (servicio sin garantía)", () => {
    const errores = validarActualizacionConfiguracion({ garantiaDiasDefecto: 0 });
    expect(errores).toHaveLength(0);
  });

  it("caso de error: acumula un error por cada campo inválido", () => {
    const errores = validarActualizacionConfiguracion({
      nombreNegocio: "   ",
      plazoAbandonoDias: -1,
      anticipoPorcentajeDefecto: 200,
    });
    expect(errores).toHaveLength(3);
  });
});
