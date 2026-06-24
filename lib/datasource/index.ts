import "server-only";
import { dataSourceKind } from "@/lib/env";
import { postgresDataSource } from "./postgres";
import { metabaseDataSource } from "./metabase";
import type { DataSource } from "./types";

// Elige el backend según la env var DATA_SOURCE (default: postgres).
export function getDataSource(): DataSource {
  return dataSourceKind() === "metabase"
    ? metabaseDataSource
    : postgresDataSource;
}

export type { DataSource, Row } from "./types";
