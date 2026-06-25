// Tipos de dominio del programa de afiliados.
// Sustituyen a los tipos que vivían en lib/mock.ts (ese archivo se retira al
// terminar la migración a datos reales).

// Planes de Nova Recruiter — vienen de raw.stripe_recruiter_products.name.
export type PlanTier = "Free" | "Starter" | "Growth" | "Enterprise";

export type UserRole = "affiliate" | "admin";
export type AffiliateTier = "Bronze" | "Silver" | "Gold";
export type AffiliateStatus = "active" | "pending" | "suspended";
export type ApplicationStatus = "pending" | "approved" | "rejected";

// Perfil de la app (1:1 con auth.users). El rol también va en app_metadata del
// JWT para poder protegerlo en el proxy sin tocar la BD.
export type Profile = {
  id: string; // uuid = auth.users.id
  email: string;
  full_name: string;
  company: string | null;
  role: UserRole;
  tier: AffiliateTier;
  status: AffiliateStatus;
  payout_method: string | null;
  referral_slug: string | null;
  onboarded_at: string | null;
  created_at: string;
};

// Solicitud del funnel público /apply.
export type Application = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  role: string | null; // su puesto, texto libre
  reach: string | null;
  linkedin: string | null;
  pitch: string | null;
  bg: string | null;
  status: ApplicationStatus;
  created_at: string;
};

// Cupón asignado por el admin a un affiliate. Guardamos tanto el código legible
// (lo que teclea el lead) como el nombre del cupón, porque la atribución puede
// venir por cualquiera de los dos (ver lib/warehouse.ts).
export type CouponAssignment = {
  id: string;
  affiliate_id: string;
  promotion_code: string; // p.ej. "JORDIVILA"
  coupon_name: string | null; // p.ej. "Jordi Vila Special Discount"
  stripe_coupon_id: string | null;
  assigned_by: string | null;
  assigned_at: string;
};

// Catálogo de promotion codes de Stripe, sincronizado desde el warehouse para
// que el admin elija de una lista al asignar.
export type CouponCatalogEntry = {
  promotion_code_id: string; // promo_... (PK)
  code: string; // código legible
  coupon_id: string | null;
  coupon_name: string | null;
  percent_off: number | null;
  amount_off: number | null;
  active: boolean;
  times_redeemed: number | null;
  synced_at: string;
};

// Cliente (empresa) atribuido a un affiliate, materializado por el sync.
export type AttributedClient = {
  id: string;
  recruiter_client_id: number;
  company_name: string | null;
  client_status: string | null; // ACTIVE / ...
  stripe_customer_id: string | null;
  coupon_code: string | null; // promotion code (legible) usado
  coupon_name: string | null;
  plan_tier: PlanTier | null;
  subscription_status: string | null;
  affiliate_id: string | null; // FK -> profiles.id (resuelto en el sync)
  payout_amount: number; // EUR
  converted_at: string | null;
  last_synced_at: string;
  // Persona concreta de la empresa que pagó con el cupón (representante
  // principal del cliente en el warehouse). Datos personales: solo visibles
  // para el affiliate dueño de la fila (RLS).
  contact_name: string | null;
  contact_email: string | null;
  contact_role: string | null;
};
