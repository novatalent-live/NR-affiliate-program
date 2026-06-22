@AGENTS.md

# Nova Recruiter Affiliate Program

Programa de afiliados para **Nova Recruiter**: recruiters refieren empresas/leads
que se convierten en clientes de pago, y cobran una comisión one-time por cada
conversión. App web con dos roles: **affiliate** y **admin**.

Repo de equipo (cuenta `francofiorioli-lab`), 4 personas, flujo de PRs.
Despliegue en **Vercel** (proyecto en cuenta de Franco). El plan de trabajo y el
estado vivo están en `PLAN.md`.

## Stack

- **Next.js 16** App Router + TypeScript. OJO: en Next 16 el `middleware` se
  llama `proxy` y vive en `proxy.ts` (ver `@AGENTS.md`: no asumir la API de Next
  que conoces, leer `node_modules/next/dist/docs/`).
- **React 19**.
- **Supabase** (`@supabase/ssr`) para auth + BD de la app, con RLS.
- **postgres** (`postgres.js`) para leer el **warehouse analítico** (read-only).

## Rutas

| Ruta | Qué es |
|------|--------|
| `/` | Landing de marketing (réplica de recruiting.novatalent.com/affiliate-program) |
| `/apply` | Formulario público de solicitud → tabla `applications` |
| `/login` | Login de partner (Supabase password) |
| `/onboarding` | Checklist de alta del affiliate (4 pasos) |
| `/dashboard` | App del affiliate: clientes atribuidos, cupón, comisiones |
| `/admin` | App de admin: solicitudes, CRM de affiliates, asignación de cupones, leaderboard |
| `/api/sync` | Job (cron 06:00 + botón admin) que sincroniza cupones y atribución |

## Modelo de datos (supabase/migrations/0001_init.sql)

- `profiles` — 1:1 con `auth.users`. Rol/tier/status; un affiliate no puede
  auto-escalar (trigger `lock_privileged_profile_fields`).
- `applications` — funnel público; solo admin las lee/edita.
- `coupon_assignments` — un promotion code ↔ un affiliate (índices únicos).
- `coupon_catalog` — promotion codes de Stripe sincronizados del warehouse.
- `attributed_clients` — 1 fila por empresa cliente, materializada por el sync.

## Seguridad / auth

- El **rol** vive en `app_metadata` del JWT (no solo en `profiles`), para leerlo
  en `proxy.ts` y en la policy SQL `is_admin()`.
- **Lecturas de affiliate**: cliente de sesión (anon key) + RLS aísla sus filas.
- **Escrituras de admin y el sync**: cliente **service-role** (ignora RLS) desde
  Server Actions (`app/*/actions.ts`) o Route Handlers. Nunca exponer la service
  role key al cliente.
- `proxy.ts` es la primera barrera de rutas; `lib/auth.ts`
  (`requireProfile`/`requireAdmin`) re-verifica dentro de los Server Components.

## Atribución (lib/warehouse.ts + app/api/sync/route.ts)

El warehouse (`raw.stripe_recruiter_*`, `raw.recruiter_client`) es **solo
lectura**. El descuento de Stripe puede venir en la invoice, su array
`discounts`, la subscription o el customer: se unen todos, una fila por customer.
La atribución cliente → affiliate se resuelve por `promotion_code`, luego
`coupon_name`, luego `stripe_coupon_id`. La comisión por plan está en
`lib/payouts.ts` (Starter 30, Growth 100, Enterprise 20% anual; Enterprise
pendiente de traer el valor anual).

## Variables de entorno

Ver `.env.example`. Nunca commitear secretos. La service role key y la
`WAREHOUSE_DATABASE_URL` (rol read-only) son solo de servidor.

## Reglas de trabajo en este repo

- **No commitear directo a `main`**; rama feature + PR (ver `SETUP.md`).
- **Nunca `git commit` sin que Alberto lo pida** explícitamente.
- No tocar la config de git (no sobrescribir el git user).
- Mantener el repo **fuera de OneDrive** (corrompe git).
- Crear contenido en Stripe/Supabase de producción solo con plan aprobado.
