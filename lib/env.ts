// Acceso centralizado a las variables de entorno, con mensajes de error claros.
//
// Diseño: la validación es LAZY (se valida al llamar al getter, no al importar
// el módulo), para que sea seguro importar este archivo tanto desde el servidor
// como desde el cliente. Las vars NEXT_PUBLIC_* se referencian de forma LITERAL
// porque Next solo las inyecta en el bundle del browser cuando ve el literal
// `process.env.NEXT_PUBLIC_...` en el código (un acceso dinámico no se inlinea).

function required(name: string, value: string | undefined): string {
  if (!value || value.trim() === "") {
    throw new Error(
      `Falta la variable de entorno ${name}. Cópiala de .env.example a .env.local (local) o configúrala en Vercel.`,
    );
  }
  return value;
}

// Vars públicas (cliente + servidor). Inyectadas por Next en el bundle.
export function publicEnv() {
  return {
    supabaseUrl: required(
      "NEXT_PUBLIC_SUPABASE_URL",
      process.env.NEXT_PUBLIC_SUPABASE_URL,
    ),
    supabaseAnonKey: required(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    ),
  };
}

// Service role: ignora RLS. SOLO servidor (sync y operaciones de admin).
export function supabaseServiceRoleKey(): string {
  return required(
    "SUPABASE_SERVICE_ROLE_KEY",
    process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

// Connection string read-only del warehouse analítico. SOLO servidor (sync).
// Solo se necesita si DATA_SOURCE = postgres.
export function warehouseUrl(): string {
  return required("WAREHOUSE_DATABASE_URL", process.env.WAREHOUSE_DATABASE_URL);
}

// Origen de datos del warehouse: lectura directa (postgres) o vía la API de
// Metabase. Default: postgres.
export function dataSourceKind(): "postgres" | "metabase" {
  return (process.env.DATA_SOURCE ?? "postgres").toLowerCase() === "metabase"
    ? "metabase"
    : "postgres";
}

// Config de la API de Metabase. SOLO servidor. Solo se necesita si
// DATA_SOURCE = metabase.
export function metabaseConfig(): {
  url: string;
  apiKey: string;
  databaseId: number;
} {
  const id = Number(
    required("METABASE_DATABASE_ID", process.env.METABASE_DATABASE_ID),
  );
  if (!Number.isInteger(id)) {
    throw new Error("METABASE_DATABASE_ID debe ser el id numérico de la BD en Metabase.");
  }
  return {
    url: required("METABASE_URL", process.env.METABASE_URL).replace(/\/+$/, ""),
    apiKey: required("METABASE_API_KEY", process.env.METABASE_API_KEY),
    databaseId: id,
  };
}

// Secreto del cron de Vercel. Devuelve null si no está configurado (el llamante
// decide si eso es aceptable); no lanza, para no romper el botón de sync admin.
export function cronSecret(): string | null {
  const v = process.env.CRON_SECRET;
  return v && v.trim() !== "" ? v : null;
}
