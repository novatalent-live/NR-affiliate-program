# Nova Recruiter Partners — Affiliate Program

Programa de afiliados para **Nova Recruiter**: recruiters refieren empresas/leads
que se convierten en clientes de pago y cobran una comisión one-time por cada
conversión. App web con dos roles: **affiliate** y **admin**.

## Stack

- **Next.js 16** (App Router + TypeScript). En Next 16 el middleware se llama
  `proxy` y vive en `proxy.ts` (ver `AGENTS.md`).
- **React 19**.
- **Supabase** (`@supabase/ssr`) para auth + base de datos de la app, con RLS.
- **postgres** (`postgres.js`) para leer el **warehouse analítico** (solo lectura).
- Despliegue en **Vercel** (cron diario para el sync).

### Rutas
| Ruta | Descripción |
|------|-------------|
| `/` | Landing de marketing (incentivos, calculadora, FAQ, CTA) |
| `/apply` | Formulario público de solicitud → tabla `applications` |
| `/login` | Login de partner (Supabase password) |
| `/onboarding` | Checklist de alta del affiliate (4 pasos) |
| `/dashboard` | App del affiliate: clientes atribuidos, cupón, comisiones, tier |
| `/admin` | App de admin: solicitudes, CRM de affiliates, asignación de cupones |
| `/api/sync` | Job (cron 06:00 + botón admin) que sincroniza cupones y atribución |

## Modelo de datos (`supabase/migrations/`)

`profiles`, `applications`, `coupon_assignments`, `coupon_catalog`,
`attributed_clients`. La seguridad es por RLS; las escrituras de admin/sync van
con el cliente service-role. Detalle en `AGENTS.md` y en los comentarios de la
migración `0001_init.sql`.

## Comisiones (`lib/payouts.ts`)

One-time por cliente convertido, según el plan que contrata el cliente:
Starter 30 € · Growth 100 € · Enterprise 20 % del valor anual del deal. El tier
del affiliate (Bronze/Silver/Gold) lo recalcula el sync según el nº de clientes
activos de pago (`lib/tier.ts`).

## Arrancarlo en local

```bash
npm install
cp .env.example .env.local   # rellenar con las claves de Supabase
npm run dev                  # http://localhost:3000
```

Requiere **Node 18+**. La configuración de Supabase, el alta del primer admin y
el sync están en **`docs/ADMIN_SETUP.md`**.

## Scripts

```bash
npm run dev     # desarrollo
npm run build   # build de producción
npm run lint    # eslint
npm run test    # tests (Vitest) — lógica de comisiones y tier
```

## Estado y pendientes

El estado vivo del proyecto y las tareas pendientes están en **`PLAN.md`**.

## Team workflow

- `main` es la rama estable. **No commitear directo a `main`.**
- Cada persona trabaja en una rama `feature/...` y abre un Pull Request.
- Mantener el repo **fuera de OneDrive** (corrompe git). Ver `SETUP.md`.
