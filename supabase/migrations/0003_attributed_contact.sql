-- Nova Recruiter Affiliate Program — persona de contacto del cliente atribuido
--
-- El affiliate quiere ver en su dashboard QUIÉN (persona concreta) pagó con su
-- cupón, no solo el nombre de la empresa. Esa persona es el representante
-- principal de la empresa en el warehouse (raw.recruiter_client_representative,
-- el de menor id por client_id; ver lib/warehouse.ts). El sync rellena estas
-- columnas en cada pasada.
--
-- La RLS de attributed_clients (migración 0001) ya limita cada fila a su
-- affiliate, así que el contacto solo es visible para el affiliate que atrajo a
-- esa empresa. Son datos personales (nombre/email): no exponer fuera de esa fila.

alter table public.attributed_clients
  add column if not exists contact_name  text,
  add column if not exists contact_email text,
  add column if not exists contact_role  text;
