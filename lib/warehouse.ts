import "server-only";
import postgres from "postgres";

// Acceso SOLO LECTURA al warehouse analítico (database 2 / esquema raw).
// La connection string debe ser de un rol read-only. Se usa exclusivamente en
// el job de sync (server). El cliente nunca importa este módulo.

let sql: ReturnType<typeof postgres> | null = null;

function db() {
  if (!sql) {
    const url = process.env.WAREHOUSE_DATABASE_URL;
    if (!url) {
      throw new Error("WAREHOUSE_DATABASE_URL no está configurada");
    }
    sql = postgres(url, {
      // El warehouse gestionado normalmente exige SSL. Si tu URL ya lleva
      // sslmode, postgres.js lo respeta; 'require' no verifica CA.
      ssl: process.env.WAREHOUSE_SSL === "disable" ? false : "require",
      prepare: false, // compatibilidad con pgbouncer/poolers
      max: 2,
      idle_timeout: 20,
    });
  }
  return sql;
}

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
         prod.name as plan_tier
  from raw.stripe_recruiter_subscriptions s
  left join raw.stripe_recruiter_products prod
    on prod.id = coalesce(s.plan->>'product', s.items->'data'->0->'price'->>'product')
  order by s.customer, s.created desc nulls last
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
       sub.subscription_status
from ranked r
join raw.recruiter_client rc on rc.provider_customer_id = r.stripe_customer_id
left join sub on sub.customer = r.stripe_customer_id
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
  const rows = await db().unsafe(ATTRIBUTION_QUERY);
  return rows as unknown as WarehouseAttributionRow[];
}

export async function fetchCouponCatalog(): Promise<WarehouseCouponRow[]> {
  const rows = await db().unsafe(COUPON_CATALOG_QUERY);
  return rows as unknown as WarehouseCouponRow[];
}

export async function closeWarehouse() {
  if (sql) {
    await sql.end({ timeout: 5 });
    sql = null;
  }
}
