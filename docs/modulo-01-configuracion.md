# Módulo 1 — Configuración

**Versión:** `amigofrank-core-v0.1.0`

## Resumen

Registro único de parámetros operativos del negocio (datos de contacto, plazos de abandono y retención de contraseñas, política de anticipo por defecto, textos legales de autorización). Es la base que módulos futuros (Órdenes, Accesos, WhatsApp) van a leer como reglas.

## Arquitectura

```
src/core/configuracion/validaciones.ts   → reglas de negocio puras (sin framework)
src/modules/configuracion/
  schema.ts        → validación de forma/tipo del body (zod)
  repositorio.ts    → acceso a datos vía Prisma + interfaz PuertoRepositorioConfiguracion
  servicio.ts       → orquesta validación + repositorio
  rutas.ts          → handlers HTTP agnósticos de framework
  seed.ts           → valores por defecto al preparar un ambiente nuevo
  index.ts          → composición del módulo (factory)
shared/tipos/configuracion.ts → tipo público Configuracion
app/api/configuracion/route.ts → adaptador delgado de Next.js
prisma/schema.prisma → modelo Configuracion
prisma/migrations/20260101000000_init/ → primera migración versionada
tests/configuracion/ → 25 pruebas (validaciones, servicio, rutas)
```

Dos capas de validación a propósito:

1. **zod (`schema.ts`)** valida forma/tipo en el borde de la API.
2. **`core/configuracion/validaciones.ts`** valida reglas de negocio (plazos positivos, porcentaje en rango, etc.), sin depender de zod ni de ningún framework — se puede probar de forma aislada.

## Cambios realizados

- Se creó el proyecto base (`package.json`, `tsconfig.json` en modo estricto, ESLint, Vitest, Prettier, `.editorconfig`).
- Se definió el modelo `Configuracion` en `prisma/schema.prisma`, con su primera migración versionada en `prisma/migrations/20260101000000_init/`.
- Se implementó el módulo completo: validaciones, esquema zod, repositorio, servicio, handlers HTTP, seed y la ruta real de Next.js.
- Andamiaje mínimo de Next.js para correr de punta a punta: `next.config.js`, `app/layout.tsx`, `app/page.tsx`, `next-env.d.ts`.
- Scripts nuevos: `db:migrate` (`prisma migrate dev`), `db:migrate:deploy` (`prisma migrate deploy`), `format`, `format:check`, y `check` (typecheck + lint + test en un solo comando). Se retiró `prisma:push` — el flujo oficial del proyecto es migraciones versionadas, no sincronización directa del schema.
- 25 pruebas (felices, de error y límite) — todas pasan.
- `tsc --noEmit`, `eslint`, `prettier --check` y `next build` sin errores.

## Pendientes / Limitaciones

- **`prisma generate` y `prisma migrate dev` no se pudieron ejecutar contra el motor real en este entorno** porque ambos requieren descargar binarios desde `binaries.prisma.sh`, un dominio fuera de la lista de red permitida en este sandbox. Por eso la migración inicial (`prisma/migrations/20260101000000_init/migration.sql`) fue **escrita a mano**, replicando exactamente lo que `prisma migrate dev --name init` habría generado a partir del schema actual. Es una práctica válida, pero **debes verificarla** la primera vez que corras `npm run db:migrate` en tu máquina: Prisma comparará esta migración contra el schema y, si coinciden (deberían), la marcará como aplicada sin generar una nueva; si detecta una diferencia, te lo va a señalar explícitamente antes de aplicar nada.
- El typecheck se validó contra el stub de tipos que Prisma coloca antes de generar (`PrismaClient` como `any`) — suficiente para confirmar que el resto del código tipa correctamente, pero no reemplaza correr `prisma generate` de verdad.
- No hay una base de datos real conectada en este entorno — no se probó `obtener()`/`actualizar()` contra Postgres real, solo contra el doble de prueba en memoria y contra un servidor real (`next start`) que confirmó que el cableado es correcto (ver pruebas manuales abajo).
- No se generó ningún componente visual más allá de la página mínima de estado — las pantallas reales llegan con el módulo de Clientes.

## Puntos de integración con módulos futuros

- **Órdenes** leerá `plazoAbandonoDias` para la transición automática a `Abandonado`.
- **Accesos/contraseñas** leerá `diasRetencionContrasenas` para calcular `fecha_borrado_programado`.
- **Cotizaciones** leerá `anticipoPorcentajeDefecto` como sugerencia inicial de anticipo.
- **Servicios** usará `garantiaDiasDefecto` cuando un servicio no defina su propio plazo de garantía.
- **Órdenes** (autorizaciones) mostrará `textoAutorizacionPruebas` y `textoAutorizacionRespaldo` al capturar el consentimiento del cliente.

## Lista de verificación de cierre

- [x] Compila (`tsc --noEmit` sin errores)
- [x] Sin errores de ESLint
- [x] Formato consistente (`prettier --check` sin diferencias)
- [x] Sin imports muertos ni funciones sin usar
- [x] Reglas de negocio cubiertas por pruebas (25/25 pasan)
- [x] `next build` compila de punta a punta
- [x] El módulo funciona sin depender de módulos futuros
- [ ] `prisma generate` / `prisma migrate dev` contra el motor real — pendiente de un entorno con acceso a `binaries.prisma.sh`

## Pruebas manuales sugeridas (una vez desplegado con base de datos real)

1. `npm run db:migrate` en un ambiente recién creado → debe aplicar (o confirmar) la migración `20260101000000_init` y crear la tabla `configuracion`.
2. `GET /api/configuracion` → debe devolver los valores por defecto sin necesitar seed manual (la primera lectura los crea sola).
3. `PATCH /api/configuracion` con `{ "plazoAbandonoDias": 45 }` → 200, y una segunda lectura debe reflejar 45.
4. `PATCH /api/configuracion` con `{ "plazoAbandonoDias": -5 }` → 422 con el motivo específico.
5. `PATCH /api/configuracion` con `{ "campoInventado": 1 }` → 422 (rechazado por forma, antes de llegar a la regla de negocio).
