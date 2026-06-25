import "server-only";
import { getDataSource } from "@/lib/datasource";

// Acceso SOLO LECTURA al warehouse analítico (database 2 / esquema raw).
// Define las queries; la EJECUCIÓN la delega en el DataSource elegido por la env
// DATA_SOURCE (postgres directo o API de Metabase, ver lib/datasource/). Se usa
// exclusivamente en el job de sync (server). El cliente nunca importa esto.

export type WarehouseAttributionRow = {
  recruiter_client_id: number;
  company_name: string | null;
  client_status: string | null;
  converted_at: string | null;
  stripe_customer_id: string;
  promotion_code: string | null; // código legible resuelto (puede ser null)
  coupon_name: string | null;
  coupon_id: string | null;
  plan_tier: string | null;
  subscription_status: string | null;
  // Valor anual estimado del deal en EUR (solo se usa para la comisión
  // Enterprise = 20% anual). numeric -> postgres.js lo devuelve como string.
  annual_value_eur: number | string | null;
  // Persona de contacto de la empresa cliente (representante principal). El
  // affiliate la ve en su dashboard como "quién pagó con tu cupón".
  contact_first_name: string | null;
  contact_last_name: string | null;
  contact_email: string | null;
  contact_role: string | null;
};

export type WarehouseCouponRow = {
  promotion_code_id: string;
  code: string;
  coupon_id: string | null;
  coupon_name: string | null;
  percent_off: number | null;
  amount_off: number | null;
  active: boolean;
  times_redeemed: number | null;
};

// Cadena de atribución cliente -> cupón. El descuento puede vivir en la invoice
// (registro duradero), en su array `discounts`, en la subscription o en el
// customer; los unimos todos y nos quedamos con una fila por customer.
const ATTRIBUTION_QUERY = /* sql */ `
with usage as (
  select i.customer as stripe_customer_id,
         i.discount->'coupon'->>'id'   as coupon_id,
         i.discount->'coupon'->>'name' as coupon_name,
         i.discount->>'promotion_code' as promotion_code_id
  from raw.stripe_recruiter_invoices i
  where i.discount is not null
  union all
  select i.customer,
         d->'coupon'->>'id',
         d->'coupon'->>'name',
         d->>'promotion_code'
  from raw.stripe_recruiter_invoices i,
       lateral jsonb_array_elements(coalesce(i.discounts, '[]'::jsonb)) as d
  where jsonb_typeof(i.discounts) = 'array'
  union all
  select s.customer,
         s.discount->'coupon'->>'id',
         s.discount->'coupon'->>'name',
         s.discount->>'promotion_code'
  from raw.stripe_recruiter_subscriptions s
  where s.discount is not null
  union all
  select c.id,
         c.discount->'coupon'->>'id',
         c.discount->'coupon'->>'name',
         c.discount->>'promotion_code'
  from raw.stripe_recruiter_customers c
  where c.discount is not null
),
usage_clean as (
  select distinct stripe_customer_id, coupon_id, coupon_name, promotion_code_id
  from usage
  where stripe_customer_id is not null
    and (coupon_id is not null or coupon_name is not null or promotion_code_id is not null)
),
ranked as (
  select u.*,
         pc.code as promotion_code,
         row_number() over (
           partition by u.stripe_customer_id
           order by (u.promotion_code_id is not null) desc,
                    (u.coupon_name is not null) desc
         ) as rn
  from usage_clean u
  left join raw.stripe_recruiter_promotion_codes pc on pc.id = u.promotion_code_id
),
sub as (
  select distinct on (s.customer)
         s.customer,
         s.status as subscription_status,
         prod.name as plan_tier,
         -- Valor anual estimado del deal (solo relevante para Enterprise).
         -- ASUNCIÓN A VERIFICAR contra el warehouse real (Fase 6 del plan): que
         -- el precio viva en items.data[0].price con unit_amount (céntimos),
         -- recurring.{interval, interval_count} y quantity en el item. Si la
         -- forma real difiere, ajustar aquí (devuelve null si falta unit_amount,
         -- y entonces el payout Enterprise cae a 0 con log en el sync).
         case
           when (s.items->'data'->0->'price'->>'unit_amount') is null then null
           else round(
             (s.items->'data'->0->'price'->>'unit_amount')::numeric / 100.0
             * coalesce((s.items->'data'->0->>'quantity')::numeric, 1)
             * case (s.items->'data'->0->'price'->'recurring'->>'interval')
                 when 'year'  then 1.0  / coalesce((s.items->'data'->0->'price'->'recurring'->>'interval_count')::numeric, 1)
                 when 'month' then 12.0 / coalesce((s.items->'data'->0->'price'->'recurring'->>'interval_count')::numeric, 1)
                 when 'week'  then 52.0 / coalesce((s.items->'data'->0->'price'->'recurring'->>'interval_count')::numeric, 1)
                 when 'day'   then 365.0/ coalesce((s.items->'data'->0->'price'->'recurring'->>'interval_count')::numeric, 1)
                 else 1.0
               end
           )
         end as annual_value_eur
  from raw.stripe_recruiter_subscriptions s
  left join raw.stripe_recruiter_products prod
    on prod.id = coalesce(s.plan->>'product', s.items->'data'->0->'price'->>'product')
  order by s.customer, s.created desc nulls last
),
-- Representante principal de cada empresa = el de menor id (el más antiguo, que
-- suele ser quien creó la cuenta). distinct on garantiza una sola persona por
-- empresa para no multiplicar filas en la atribución.
primary_rep as (
  select distinct on (client_id)
         client_id, first_name, last_name, email, role
  from raw.recruiter_client_representative
  order by client_id, id asc
)
select rc.id            as recruiter_client_id,
       rc.company_name  as company_name,
       rc.status        as client_status,
       rc.created_at    as converted_at,
       r.stripe_customer_id,
       r.promotion_code,
       r.coupon_name,
       r.coupon_id,
       sub.plan_tier,
       sub.subscription_status,
       sub.annual_value_eur,
       pr.first_name    as contact_first_name,
       pr.last_name     as contact_last_name,
       pr.email         as contact_email,
       pr.role          as contact_role
from ranked r
join raw.recruiter_client rc on rc.provider_customer_id = r.stripe_customer_id
left join sub on sub.customer = r.stripe_customer_id
left join primary_rep pr on pr.client_id = rc.id
where r.rn = 1
`;

const COUPON_CATALOG_QUERY = /* sql */ `
select pc.id                                as promotion_code_id,
       pc.code                              as code,
       pc.coupon->>'id'                     as coupon_id,
       pc.coupon->>'name'                   as coupon_name,
       (pc.coupon->>'percent_off')::numeric as percent_off,
       (pc.coupon->>'amount_off')::bigint   as amount_off,
       coalesce(pc.active, false)           as active,
       pc.times_redeemed                    as times_redeemed
from raw.stripe_recruiter_promotion_codes pc
`;

export async function fetchAttribution(): Promise<WarehouseAttributionRow[]> {
  const rows = await getDataSource().query(ATTRIBUTION_QUERY);
  return rows as unknown as WarehouseAttributionRow[];
}

export async function fetchCouponCatalog(): Promise<WarehouseCouponRow[]> {
  const rows = await getDataSource().query(COUPON_CATALOG_QUERY);
  return rows as unknown as WarehouseCouponRow[];
}

export async function closeWarehouse() {
  await getDataSource().close?.();
}
