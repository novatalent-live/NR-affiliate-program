import "server-only";
import postgres from "postgres";
import { warehouseUrl } from "@/lib/env";
import type { DataSource, Row } from "./types";

// Backend de datos: conexión DIRECTA al warehouse analítico (rol read-only).
// Es la vía más robusta (no depende de Metabase), pero requiere la
// WAREHOUSE_DATABASE_URL, que puede depender de data/billing del equipo.

let sql: ReturnType<typeof postgres> | null = null;

function db() {
  if (!sql) {
    sql = postgres(warehouseUrl(), {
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

export const postgresDataSource: DataSource = {
  async query(q: string): Promise<Row[]> {
    const rows = await db().unsafe(q);
    return rows as unknown as Row[];
  },
  async close() {
    if (sql) {
      await sql.end({ timeout: 5 });
      sql = null;
    }
  },
};
