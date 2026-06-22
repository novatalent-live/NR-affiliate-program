# PLAN — Nova Recruiter Affiliate Program

Estado vivo del proyecto y tareas pendientes. Actualizar a medida que se avanza.
No marcar `[x]` hasta que el entregable esté verificado de verdad.

Última revisión: 2026-06-22

---

## Resumen de estado

El proyecto está mucho más avanzado de lo que dice el README (que aún habla de
"mock data"). Ya existe una **migración completa a Supabase**: auth real, RLS,
server actions, y un sync diario que atribuye clientes a affiliates vía los
cupones de Stripe leídos del warehouse analítico.

> AVISO IMPORTANTE: gran parte de este trabajo está **sin commitear** en la rama
> `feature/alberto-marketing-auth-stripe`. Commitear y pushear es la prioridad 0.

Stack: Next.js 16 (App Router, `proxy.ts` en vez de `middleware`), React 19,
Supabase (`@supabase/ssr`), `postgres` para el warehouse read-only. Type-check
limpio (`npx tsc --noEmit`).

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

## Pendiente

### P0 — Crítico (antes de cualquier otra cosa)
- [ ] **Commitear y pushear** la rama `feature/alberto-marketing-auth-stripe`
      (toda la migración Supabase está solo en el working tree local).
- [ ] Abrir PR contra `main` (repo de equipo, flujo de PRs según SETUP.md).

### P1 — Para que funcione en real (prod / demo con datos reales)
- [ ] Crear/configurar el proyecto **Supabase** real y **aplicar la migración**
      `0001_init.sql`.
- [ ] Configurar env vars en **Vercel** (ver `.env.example`):
      `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
      `SUPABASE_SERVICE_ROLE_KEY`, `WAREHOUSE_DATABASE_URL` (rol read-only),
      `CRON_SECRET`.
- [ ] Crear el **primer admin** a mano (no hay flujo de alta de admin): usuario en
      Supabase Auth con `app_metadata.role = "admin"` + fila en `profiles`.
- [ ] Validar el sync end-to-end contra el warehouse real: que las tablas
      `raw.stripe_recruiter_*` y `raw.recruiter_client` existan y devuelvan filas,
      y que la atribución cuadre.
- [ ] Verificar que el cron de Vercel dispara `/api/sync` con el `CRON_SECRET`.

### P2 — Completar funcionalidad
- [ ] **Comisión Enterprise**: hoy devuelve 0 (`payouts.ts` / sync marcado
      "pendiente v2"). Traer el valor anual del deal desde el warehouse y aplicar
      el 20%.
- [ ] Confirmar el importe de **Growth**: el código usa 100 €, pero el commit
      `b2da964` menciona 75 €. Alinear código + landing.
- [ ] Lógica de **tier** (Bronze/Silver/Gold): el campo existe pero nada lo
      actualiza. Decidir reglas o quitarlo del MVP.
- [ ] Actualizar **README.md** y **SETUP.md** (siguen describiendo mock data y
      `lib/mock.ts`, que ya no existe).

### P3 — Mejoras / open items
- [ ] Alertas de churn → Slack/Gmail (open item del README).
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
3. **Modelo de comisión definitivo** (importe Growth 75 vs 100, tratamiento de
   Enterprise).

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
