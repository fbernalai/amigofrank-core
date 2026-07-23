/**
 * Reglas de negocio puras para Configuración.
 * No depende de Prisma, de Next.js ni de ningún framework: solo funciones
 * que reciben datos y devuelven si son válidos, para poder probarse
 * de forma aislada (Fase 3, Entregable 14).
 */

export interface ErrorValidacion {
  campo: string;
  motivo: string;
}

/** Un plazo en días debe ser un entero positivo (0 no tiene sentido de negocio: significaría abandono inmediato). */
export function validarPlazoEnDias(valor: number, campo: string): ErrorValidacion | null {
  if (!Number.isInteger(valor) || valor <= 0) {
    return { campo, motivo: `${campo} debe ser un número entero mayor a 0` };
  }
  return null;
}

/** Un porcentaje de anticipo debe estar entre 1 y 100. 0% no sería "anticipo" y >100% no tiene sentido. */
export function validarPorcentajeAnticipo(valor: number): ErrorValidacion | null {
  if (!Number.isInteger(valor) || valor < 1 || valor > 100) {
    return { campo: "anticipoPorcentajeDefecto", motivo: "debe ser un entero entre 1 y 100" };
  }
  return null;
}

/**
 * Formato mínimo de un número de WhatsApp: solo dígitos, con longitud razonable.
 * No se valida contra un catálogo de ladas de país — eso sería complejidad
 * innecesaria para un solo negocio con un solo número.
 */
export function validarTelefonoWhatsapp(valor: string): ErrorValidacion | null {
  const soloDigitos = /^\d{10,15}$/;
  if (!soloDigitos.test(valor)) {
    return {
      campo: "telefonoWhatsapp",
      motivo: "debe contener solo dígitos, entre 10 y 15 caracteres",
    };
  }
  return null;
}

/** Un texto legal no puede guardarse vacío: si el campo existe, debe tener contenido real. */
export function validarTextoLegal(valor: string, campo: string): ErrorValidacion | null {
  if (valor.trim().length === 0) {
    return { campo, motivo: `${campo} no puede estar vacío` };
  }
  return null;
}

/**
 * Entrada aceptada para actualizar Configuración: todos los campos son
 * opcionales porque un PATCH puede tocar solo algunos.
 */
export interface ActualizarConfiguracionInput {
  nombreNegocio?: string | undefined;
  telefonoWhatsapp?: string | undefined;
  direccion?: string | null | undefined;
  plazoAbandonoDias?: number | undefined;
  diasRetencionContrasenas?: number | undefined;
  anticipoPorcentajeDefecto?: number | undefined;
  garantiaDiasDefecto?: number | undefined;
  textoAutorizacionPruebas?: string | undefined;
  textoAutorizacionRespaldo?: string | undefined;
}

/**
 * Valida únicamente los campos presentes en la entrada (no exige que
 * vengan todos, porque PATCH es parcial por definición).
 */
export function validarActualizacionConfiguracion(
  input: ActualizarConfiguracionInput,
): ErrorValidacion[] {
  const errores: ErrorValidacion[] = [];

  if (input.nombreNegocio !== undefined && input.nombreNegocio.trim().length === 0) {
    errores.push({ campo: "nombreNegocio", motivo: "no puede estar vacío" });
  }

  if (input.telefonoWhatsapp !== undefined) {
    const error = validarTelefonoWhatsapp(input.telefonoWhatsapp);
    if (error) errores.push(error);
  }

  if (input.plazoAbandonoDias !== undefined) {
    const error = validarPlazoEnDias(input.plazoAbandonoDias, "plazoAbandonoDias");
    if (error) errores.push(error);
  }

  if (input.diasRetencionContrasenas !== undefined) {
    const error = validarPlazoEnDias(input.diasRetencionContrasenas, "diasRetencionContrasenas");
    if (error) errores.push(error);
  }

  if (input.anticipoPorcentajeDefecto !== undefined) {
    const error = validarPorcentajeAnticipo(input.anticipoPorcentajeDefecto);
    if (error) errores.push(error);
  }

  if (input.garantiaDiasDefecto !== undefined) {
    // Garantía en 0 sí tiene sentido de negocio (servicios sin garantía por defecto),
    // así que aquí solo se exige que no sea negativo, a diferencia de los otros plazos.
    if (!Number.isInteger(input.garantiaDiasDefecto) || input.garantiaDiasDefecto < 0) {
      errores.push({
        campo: "garantiaDiasDefecto",
        motivo: "debe ser un número entero mayor o igual a 0",
      });
    }
  }

  if (input.textoAutorizacionPruebas !== undefined) {
    const error = validarTextoLegal(input.textoAutorizacionPruebas, "textoAutorizacionPruebas");
    if (error) errores.push(error);
  }

  if (input.textoAutorizacionRespaldo !== undefined) {
    const error = validarTextoLegal(input.textoAutorizacionRespaldo, "textoAutorizacionRespaldo");
    if (error) errores.push(error);
  }

  return errores;
}
