import type { Row } from "./types";

// Convierte la respuesta tabular de Metabase (cols + filas como arrays) en filas
// como objetos {nombreColumna: valor}, igual que devuelve postgres.js. Los
// nombres salen de cols[].name, que para queries nativas son los alias exactos
// del SQL. Función pura para poder testearla sin red.
export function rowsToObjects(colNames: string[], rows: unknown[][]): Row[] {
  return rows.map((r) => {
    const obj: Row = {};
    for (let i = 0; i < colNames.length; i++) {
      obj[colNames[i]] = r[i];
    }
    return obj;
  });
}
