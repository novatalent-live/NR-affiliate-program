import "server-only";
import { metabaseConfig } from "@/lib/env";
import { rowsToObjects } from "./map";
import type { DataSource, Row } from "./types";

// Backend de datos: API REST de Metabase. Reutiliza la conexión que Metabase ya
// tiene al warehouse (database analítica), así solo hace falta una API key, no
// la connection string directa. Ejecuta el MISMO SQL nativo que el backend
// postgres vía POST /api/dataset.

type DatasetResponse = {
  data?: { rows?: unknown[][]; cols?: { name: string }[] };
  status?: string;
  error?: string;
  row_count?: number;
};

// Cap por defecto del endpoint interactivo /api/dataset. Si una respuesta llega
// justo a este número es señal de truncado: habría que paginar (LIMIT/OFFSET) o
// pasar al endpoint de export. No truncamos en silencio: lo avisamos por log.
const INTERACTIVE_ROW_CAP = 2000;

export const metabaseDataSource: DataSource = {
  async query(sql: string): Promise<Row[]> {
    const { url, apiKey, databaseId } = metabaseConfig();

    const res = await fetch(`${url}/api/dataset`, {
      method: "POST",
      headers: { "x-api-key": apiKey, "content-type": "application/json" },
      body: JSON.stringify({
        database: databaseId,
        type: "native",
        native: { query: sql },
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(
        `Metabase /api/dataset ${res.status}: ${text.slice(0, 500)}`,
      );
    }

    const body = (await res.json()) as DatasetResponse;
    if (body.status && body.status !== "completed") {
      throw new Error(
        `Metabase: query no completada (${body.error ?? body.status})`,
      );
    }

    const cols = body.data?.cols ?? [];
    const rows = body.data?.rows ?? [];
    if (rows.length >= INTERACTIVE_ROW_CAP) {
      console.warn(
        `[warehouse:metabase] ${rows.length} filas: posible truncado en el cap de Metabase. Si el dataset crece, paginar o usar el endpoint de export.`,
      );
    }
    return rowsToObjects(
      cols.map((c) => c.name),
      rows,
    );
  },
};
