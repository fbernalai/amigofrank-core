import { NextResponse } from "next/server";
import { crearServicioConfiguracion } from "@/modules/configuracion";
import { manejarGetConfiguracion, manejarPatchConfiguracion } from "@/modules/configuracion/rutas";

// Este archivo es intencionalmente delgado: toda la lógica vive en
// src/modules/configuracion. Aquí solo se adapta el request/response de
// Next.js al formato genérico que usan los handlers (Fase 3, Entregable 7).

export async function GET(): Promise<NextResponse> {
  const servicio = crearServicioConfiguracion();
  const respuesta = await manejarGetConfiguracion(servicio);
  return NextResponse.json(respuesta.cuerpo, { status: respuesta.status });
}

export async function PATCH(request: Request): Promise<NextResponse> {
  const servicio = crearServicioConfiguracion();
  const body: unknown = await request.json();
  const respuesta = await manejarPatchConfiguracion(servicio, body);
  return NextResponse.json(respuesta.cuerpo, { status: respuesta.status });
}
