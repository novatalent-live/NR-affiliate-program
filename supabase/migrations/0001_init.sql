-- Nova Recruiter Affiliate Program — esquema inicial
-- Modelo de seguridad:
--   * Lecturas de cada affiliate -> cliente con sesión (anon key) + RLS las aísla.
--   * Operaciones de admin y sync -> cliente service-role (ignora RLS) desde
--     Server Actions / Route Handlers.
-- El rol también se guarda en app_metadata del usuario auth para poder leerlo
-- en el proxy y en las policies (is_admin()).

-- ---------------------------------------------------------------------------
-- Helper: ¿el usuario actual es admin? (lee app_metadata del JWT)
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

-- ---------------------------------------------------------------------------
-- profiles (1:1 con auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text not null,
  full_name     text not null default '',
  company       text,
  role          text not null default 'affiliate' check (role in ('affiliate', 'admin')),
  tier          text not null default 'Bronze'    check (tier in ('Bronze', 'Silver', 'Gold')),
  status        text not null default 'active'     check (status in ('active', 'pending', 'suspended')),
  payout_method text,
  referral_slug text unique,
  onboarded_at  timestamptz,
  created_at    timestamptz not null default now()
);

-- Impide que un affiliate se auto-escale rol/tier/status vía el cliente de sesión.
create or replace function public.lock_privileged_profile_fields()
returns trigger
language plpgsql
as $$
begin
  if not public.is_admin() then
    new.role   := old.role;
    new.tier   := old.tier;
    new.status := old.status;
  end if;
  return new;
end;
$$;

create trigger profiles_lock_privileged
  before update on public.profiles
  for each row execute function public.lock_privileged_profile_fields();

-- ---------------------------------------------------------------------------
-- applications (funnel público /apply)
-- ---------------------------------------------------------------------------
create table public.applications (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  company    text,
  role       text,
  reach      text,
  linkedin   text,
  pitch      text,
  bg         text,
  status     text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- coupon_assignments (admin asigna un código a cada affiliate)
-- ---------------------------------------------------------------------------
create table public.coupon_assignments (
  id              uuid primary key default gen_random_uuid(),
  affiliate_id    uuid not null references public.profiles(id) on delete cascade,
  promotion_code  text not null,            -- código legible, p.ej. "JORDIVILA"
  coupon_name     text,                     -- p.ej. "Jordi Vila Special Discount"
  stripe_coupon_id text,
  assigned_by     uuid references public.profiles(id),
  assigned_at     timestamptz not null default now()
);
-- Un affiliate tiene como mucho un código; un código pertenece a un solo affiliate.
create unique index coupon_assignments_affiliate_uniq on public.coupon_assignments (affiliate_id);
create unique index coupon_assignments_code_uniq on public.coupon_assignments (lower(promotion_code));

-- ---------------------------------------------------------------------------
-- coupon_catalog (promotion codes de Stripe, sincronizados desde el warehouse)
-- ---------------------------------------------------------------------------
create table public.coupon_catalog (
  promotion_code_id text primary key,       -- promo_...
  code              text not null,
  coupon_id         text,
  coupon_name       text,
  percent_off       numeric,
  amount_off        bigint,
  active            boolean not null default true,
  times_redeemed    bigint,
  synced_at         timestamptz not null default now()
);
create index coupon_catalog_code_idx on public.coupon_catalog (code);

-- ---------------------------------------------------------------------------
-- attributed_clients (materializado por el sync; 1 fila por empresa cliente)
-- ---------------------------------------------------------------------------
create table public.attributed_clients (
  id                  uuid primary key default gen_random_uuid(),
  recruiter_client_id bigint not null unique,
  company_name        text,
  client_status       text,
  stripe_customer_id  text,
  coupon_code         text,                 -- promotion code (legible) usado
  coupon_name         text,
  plan_tier           text check (plan_tier in ('Free', 'Starter', 'Growth', 'Enterprise')),
  subscription_status text,
  affiliate_id        uuid references public.profiles(id) on delete set null,
  payout_amount       integer not null default 0,
  converted_at        timestamptz,
  last_synced_at      timestamptz not null default now()
);
create index attributed_clients_affiliate_idx on public.attributed_clients (affiliate_id);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.profiles           enable row level security;
alter table public.applications        enable row level security;
alter table public.coupon_assignments  enable row level security;
alter table public.coupon_catalog      enable row level security;
alter table public.attributed_clients  enable row level security;

-- profiles: ve su fila o, si admin, todas. Puede editar su propia fila
-- (el trigger bloquea rol/tier/status para no-admins). Inserts -> service role.
create policy profiles_select on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy profiles_update_own on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- applications: cualquiera puede enviar una solicitud; solo admin las lee/edita.
create policy applications_insert_public on public.applications
  for insert with check (true);
create policy applications_admin_select on public.applications
  for select using (public.is_admin());
create policy applications_admin_update on public.applications
  for update using (public.is_admin());

-- coupon_assignments: affiliate ve el suyo; admin ve todos. Escrituras -> service role.
create policy coupon_assignments_select on public.coupon_assignments
  for select using (affiliate_id = auth.uid() or public.is_admin());

-- coupon_catalog: solo admin lee. Escrituras -> service role (sync).
create policy coupon_catalog_admin_select on public.coupon_catalog
  for select using (public.is_admin());

-- attributed_clients: affiliate ve los suyos; admin ve todos. Escrituras -> service role (sync).
create policy attributed_clients_select on public.attributed_clients
  for select using (affiliate_id = auth.uid() or public.is_admin());
