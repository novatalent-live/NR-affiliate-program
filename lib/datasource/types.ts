// Abstracción del origen de datos del warehouse analítico. Permite leer las
// mismas queries SQL por dos vías intercambiables (ver lib/datasource/index.ts):
//   - postgres: conexión directa a la réplica read-only (postgres.js).
//   - metabase: API REST de Metabase (POST /api/dataset), reutilizando la
//     conexión que Metabase ya tiene configurada al warehouse.
// Sin "server-only" aquí para poder testear los helpers puros (map.ts).

export type Row = Record<string, unknown>;

export interface DataSource {
  // Ejecuta SQL nativo y devuelve filas como objetos {columna: valor}.
  query(sql: string): Promise<Row[]>;
  // Cierra conexiones si las hubiera (postgres). No-op en Metabase.
  close?(): Promise<void>;
}
