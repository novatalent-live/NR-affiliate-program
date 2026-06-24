-- Nova Recruiter Affiliate Program — tier por sync + base para comisión Enterprise
--
-- Contexto: el sync (app/api/sync/route.ts) recalcula el `tier` de cada affiliate
-- usando el cliente service-role. El trigger original (0001) revertía cualquier
-- cambio de role/tier/status salvo que `is_admin()` fuese cierto, y `is_admin()`
-- lee el rol del JWT del *usuario* — el service-role no lleva ese JWT, así que el
-- sync NO podía escribir el tier (se revertía en silencio).
--
-- Solución: permitir también al rol de Postgres `service_role` (con el que opera
-- el sync) actualizar tier/status. Un affiliate con su sesión (rol `authenticated`)
-- sigue sin poder auto-escalarse: solo admin o service_role pueden.

create or replace function public.lock_privileged_profile_fields()
returns trigger
language plpgsql
as $$
begin
  -- auth.role() devuelve el rol del request: 'authenticated' para una sesión de
  -- usuario, 'service_role' para el cliente service-role (sync / admin server).
  if not (public.is_admin() or auth.role() = 'service_role') then
    new.role   := old.role;
    new.tier   := old.tier;
    new.status := old.status;
  end if;
  return new;
end;
$$;

-- El trigger profiles_lock_privileged ya apunta a esta función por nombre; al
-- redefinirla con `create or replace` no hace falta recrear el trigger.
