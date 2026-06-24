# Puesta en marcha — Supabase, primer admin y sync

Pasos para dejar la app funcionando contra datos reales. No hay flujo de alta de
admin dentro de la app (a propósito): el primer admin se crea a mano.

## 1. Crear el proyecto Supabase

1. Crear un proyecto en [supabase.com](https://supabase.com) (región EU recomendada).
2. En **Project Settings → API**, copiar:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` `public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (¡secreta, solo servidor!)

## 2. Aplicar las migraciones

En **SQL Editor**, ejecutar **en orden**:

1. `supabase/migrations/0001_init.sql` — tablas, RLS y funciones.
2. `supabase/migrations/0002_tier_and_enterprise.sql` — permite que el sync
   (service-role) escriba el `tier`.

Comprobar que aparecen las 5 tablas (`profiles`, `applications`,
`coupon_assignments`, `coupon_catalog`, `attributed_clients`) con RLS activado.

> Con la CLI de Supabase: `supabase link` + `supabase db push` aplica todo el
> directorio `supabase/migrations` de una vez.

## 3. Variables de entorno

Copiar `.env.example` a `.env.local` y rellenar. La app arranca solo con las 3
de Supabase; las del warehouse y `CRON_SECRET` únicamente las necesita
`/api/sync` (ver sección 6 para elegir el origen de datos).

En **Vercel** → Project Settings → Environment Variables, configurar las 3 de
Supabase (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`), `CRON_SECRET`, y las del origen de datos elegido
(`DATA_SOURCE` + `WAREHOUSE_DATABASE_URL`, o `DATA_SOURCE` + `METABASE_*`).

## 4. Crear el primer admin (a mano)

1. **Auth → Users → Add user**: email + contraseña (marca "Auto Confirm User").
2. Darle el rol admin en su `app_metadata` (el JWT lo lee de ahí). En el **SQL
   Editor**:

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'TU_ADMIN@novatalent.com';
   ```

3. Crear su fila en `profiles` (usa el `id` del usuario que acabas de crear; lo
   ves en Auth → Users):

   ```sql
   insert into public.profiles (id, email, full_name, role, status)
   values ('UUID_DEL_USUARIO', 'TU_ADMIN@novatalent.com', 'Nombre Admin', 'admin', 'active');
   ```

4. Login en `/login` → debe redirigir a `/admin`.

> Para crear más admins después, repetir estos pasos. El flujo `approveApplication`
> del panel solo crea **affiliates**.

## 5. Probar el flujo de affiliate (sin warehouse)

1. Como anónimo, enviar el formulario `/apply`.
2. Como admin en `/admin`, aprobar la solicitud → se crea el usuario affiliate y
   se genera un **enlace de invitación** (recovery link). Cópialo y compártelo
   con el affiliate (no se envía por email automáticamente).
3. Con ese enlace, el affiliate fija su contraseña y entra → `/onboarding` →
   `/dashboard`.

## 6. Sync con el warehouse (cuando haya credenciales)

El sync materializa `attributed_clients` y recalcula `tier` y comisiones leyendo
el warehouse analítico (solo lectura). Hay **dos vías** para leer el warehouse,
se elige con `DATA_SOURCE`:

- **`DATA_SOURCE=metabase`** (recomendado si no tienes acceso directo al Postgres):
  usa la API REST de Metabase, que ya tiene la conexión al warehouse configurada.
  Configura `METABASE_URL`, `METABASE_API_KEY` (Admin → Settings → API Keys, con
  permiso de **native query** sobre la BD) y `METABASE_DATABASE_ID` (la BD
  analítica, normalmente `2`). No necesitas `WAREHOUSE_DATABASE_URL`.
- **`DATA_SOURCE=postgres`** (default): conexión directa. Configura
  `WAREHOUSE_DATABASE_URL` (rol **read-only**). Más robusto (no depende de
  Metabase), pero requiere esa credencial.

> Las queries SQL son las mismas en ambos casos (`lib/warehouse.ts`); solo cambia
> el transporte. Nota Metabase: `/api/dataset` corta a ~2000 filas; si el dataset
> de clientes creciera por encima, habría que paginar o usar el endpoint de
> export (el sync deja un warning en logs si detecta truncado).

1. Configurar el origen de datos elegido (arriba) y `CRON_SECRET`.
2. Disparar el sync manualmente desde el botón del panel admin, o:

   ```bash
   curl -X POST https://TU-APP.vercel.app/api/sync \
     -H "Authorization: Bearer $CRON_SECRET"
   ```

3. El cron de Vercel (`vercel.json`) lo dispara a diario a las 06:00 UTC.
4. **Verificar nombres del warehouse** (son asunciones del código, ver
   `lib/warehouse.ts`): que existan `raw.stripe_recruiter_invoices/subscriptions/
   customers/promotion_codes/products` y `raw.recruiter_client` (con
   `provider_customer_id`), que `raw.stripe_recruiter_products.name` use
   exactamente `Free/Starter/Growth/Enterprise`, y qué valores reales toma el
   estado del cliente (el dashboard asume `ACTIVE`). Ajustar las queries si difiere.

> La respuesta del sync incluye un resumen (`matched_to_affiliate`, `unmatched`,
> `enterprise_missing_value`, `tier_updates`) y deja logs `[sync] ...` en Vercel.
