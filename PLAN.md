# PLAN — Nova Recruiter Affiliate Program

Estado vivo del proyecto y tareas pendientes. Actualizar a medida que se avanza.
No marcar `[x]` hasta que el entregable esté verificado de verdad.

Última revisión: 2026-06-23

---

## Resumen de estado

Existe una **migración completa a Supabase**: auth real, RLS, server actions, y
un sync diario que atribuye clientes a affiliates vía los cupones de Stripe
leídos del warehouse analítico. Todo está en `main` (el README y SETUP ya no
hablan de "mock data").

En la revisión del 2026-06-23 se completó en código el **hardening de producción**
(validación centralizada de env, sync endurecido + logging), la **lógica de tier**,
la **comisión Enterprise** (20 % del valor anual), la **persistencia del onboarding**
y **tests** de la lógica de comisiones/tier. Falta la **configuración de infra**
(Supabase real, primer admin, warehouse, Vercel) y la **verificación end-to-end**,
que dependen de credenciales aún no disponibles.

Stack: Next.js 16 (App Router, `proxy.ts` en vez de `middleware`), React 19,
Supabase (`@supabase/ssr`), `postgres` para el warehouse read-only.
`tsc --noEmit`, `eslint` y `vitest run` en verde.

---

## Hecho

- [x] Landing de marketing — réplica de `recruiting.novatalent.com/affiliate-program`
      (`app/page.tsx`, `app/marketing.module.css`, `lib/marketingLogos.ts`).
      Único añadido vs producción: botón "Partner login" → `/login`.
- [x] Login de affiliates — Supabase password auth (`app/login/page.tsx`),
      guardas de ruta en `proxy.ts`, defensa en profundidad en `lib/auth.ts`,
      redirección por rol (affiliate → `/dashboard`, admin → `/admin`).
- [x] Funnel público `/apply` → tabla `applications` (insert público vía RLS).
- [x] Esquema de BD + RLS (`supabase/migrations/0001_init.sql`): profiles,
      applications, coupon_assignments, coupon_catalog, attributed_clients.
- [x] Admin: aprobar/rechazar solicitudes (`approveApplication` crea el usuario
      auth + profile + genera recovery link para fijar contraseña).
- [x] Admin: asignar/reasignar promotion code a cada affiliate desde el catálogo
      (`assignCoupon`, índice único anti doble-asignación).
- [x] Sync `/api/sync` (cron diario 06:00 + botón admin): sincroniza catálogo de
      cupones y materializa `attributed_clients` desde el warehouse.
- [x] Dashboard de affiliate: clientes atribuidos + cupón asignado + comisiones.
- [x] Onboarding `/onboarding` (checklist de 4 pasos).

---

## Implementado el 2026-06-23 — código listo, PENDIENTE de verificación con datos reales

> No se marcan `[x]` hasta verificar end-to-end contra Supabase + warehouse reales.
> `tsc`, `eslint` y `vitest run` ya pasan en verde.

- Validación centralizada de env (`lib/env.ts`) + refactor de los clientes
  Supabase (`lib/supabase/*`) y del warehouse para usarla.
- **Origen de datos conmutable** (`lib/datasource/`): el sync lee el warehouse por
  Postgres directo o por la **API de Metabase** (`POST /api/dataset`), según
  `DATA_SOURCE`. Mismas queries SQL; solo cambia el transporte. Desbloquea el sync
  sin necesidad de la connection string directa (basta una API key de Metabase).
- Sync endurecido (`app/api/sync/route.ts`): `isAuthorized` usa `CRON_SECRET`
  (warning si falta; el endpoint sigue exigiendo sesión admin sin él), logging
  `[sync]` y resumen ampliado (`unmatched`, `enterprise_missing_value`, `tier_updates`).
- Migración `0002_tier_and_enterprise.sql`: el trigger permite al **service-role**
  escribir `tier`/`status` (antes los revertía, así que el sync no podía fijar el tier).
- Lógica de **tier** (`lib/tier.ts`, umbrales 0-2 / 3-9 / 10+) recalculada por el sync.
- **Comisión Enterprise**: valor anual del deal calculado en `lib/warehouse.ts`
  (ASUNCIÓN de schema, marcada para verificar) + `payoutForClient(plan, annual)`.
- Onboarding persiste `onboarded_at` (`app/onboarding/actions.ts`).
- Tests Vitest (`lib/payouts.test.ts`, `lib/tier.test.ts`) + script `npm run test`.
- Docs: `README.md`, `SETUP.md` y nuevo `docs/ADMIN_SETUP.md`.

---

## Pendiente

### P1 — Infra (depende de credenciales; ver `docs/ADMIN_SETUP.md`)
- [ ] Crear el proyecto **Supabase** real y aplicar las migraciones `0001` y `0002`.
- [ ] Configurar env vars en local y en **Vercel** (Supabase + `CRON_SECRET` +
      origen de datos: `DATA_SOURCE=metabase` con `METABASE_*`, o `postgres` con
      `WAREHOUSE_DATABASE_URL`).
- [ ] Crear el **primer admin** a mano (no hay flujo de alta de admin).
- [ ] Crear la **API key de Metabase** con permiso de native query sobre la BD
      analítica (si se usa `DATA_SOURCE=metabase`).

### P1 — Verificación end-to-end (cuando haya acceso al warehouse / Metabase)
- [ ] Probar el flujo affiliate: apply → approve → fijar contraseña → dashboard.
- [ ] Validar el sync contra el warehouse real (vía la fuente elegida): que
      `raw.stripe_recruiter_*` y `raw.recruiter_client` existan y devuelvan filas,
      que la atribución cuadre, y verificar las **asunciones de schema** del valor
      anual Enterprise y de los valores de estado del cliente (el dashboard asume
      `ACTIVE`). Vía Metabase: confirmar que no se trunca en el cap de filas.
- [ ] Verificar tier y comisión Enterprise con datos reales.
- [ ] Verificar que el cron de Vercel dispara `/api/sync` con el `CRON_SECRET`.

### P3 — Mejoras / open items
- [ ] Alertas de churn → Slack/Gmail (open item del README original).
- [ ] Conectar métricas de Metabase si se quieren KPIs extra.
- [ ] Pitch deck (opcional).

---

## Decisiones a confirmar con Franco / equipo

1. **Alcance de Stripe.** Decisión ya tomada: la app **NO escribe en Stripe**;
   los promotion codes ya existen (los crea billing de Nova) y la app solo los
   asigna + atribuye (lectura del warehouse). Confirmar que esa decisión sigue
   en pie y que cubre lo que se esperaba por "Stripe recruiter charges / coupons".
2. **"Client representative".** No está implementado. ¿Qué es? ¿Un rol nuevo, la
   persona de Nova que atiende al cliente referido, una vista...?
3. **Modelo de comisión.** Importe Growth: código y landing ya coinciden en 100 €
   (confirmar que es el definitivo). Enterprise: ya se implementó el 20 % del
   valor anual (confirmar la fórmula del valor anual con datos reales).
4. **Umbrales de tier.** Implementados como 0-2 Bronze / 3-9 Silver / 10+ Gold
   por nº de clientes de pago; confirmar o ajustar (ver `lib/tier.ts`).

---

## Notas de arquitectura (para no re-descubrir)

- Atribución cliente → affiliate (en `app/api/sync/route.ts`): se resuelve por
  `promotion_code` → si no, por `coupon_name` → si no, por `stripe_coupon_id`.
- La cadena de descuento de Stripe puede vivir en invoice, en su array
  `discounts`, en la subscription o en el customer; `lib/warehouse.ts` los une
  todos y se queda con una fila por customer.
- Seguridad: lecturas de affiliate = cliente de sesión (anon) + RLS; escrituras
  de admin/sync = cliente service-role (ignora RLS) desde server actions/route
  handlers. El rol vive en `app_metadata` del JWT (legible en `proxy.ts` y en la
  policy `is_admin()`).
