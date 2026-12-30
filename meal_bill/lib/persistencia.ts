import { ESTADO_INICIAL, type Estado, type Registro } from "./tipos.ts";

export const CLAVE = "meal-bill:v1";

type Almacen = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function esRegistro(valor: unknown): valor is Registro {
  if (typeof valor !== "object" || valor === null) return false;
  const r = valor as Record<string, unknown>;
  return (
    Number.isSafeInteger(r.id) &&
    typeof r.nombre === "string" &&
    typeof r.comentario === "string" &&
    Number.isSafeInteger(r.personas) &&
    (r.personas as number) > 0 &&
    Number.isSafeInteger(r.totalCentimos) &&
    (r.totalCentimos as number) >= 0
  );
}

/** Lee el estado guardado; si falta o está dañado, devuelve el inicial. */
export function cargarEstado(almacen: Almacen): Estado {
  try {
    const datos: unknown = JSON.parse(almacen.getItem(CLAVE) ?? "null");
    if (typeof datos !== "object" || datos === null) return ESTADO_INICIAL;
    const { facturaTexto, comensalesTexto, registros } = datos as Record<
      string,
      unknown
    >;
    if (
      typeof facturaTexto !== "string" ||
      typeof comensalesTexto !== "string" ||
      !Array.isArray(registros) ||
      !registros.every(esRegistro)
    ) {
      return ESTADO_INICIAL;
    }
    return { facturaTexto, comensalesTexto, registros };
  } catch {
    return ESTADO_INICIAL;
  }
}

export function guardarEstado(almacen: Almacen, estado: Estado): void {
  almacen.setItem(CLAVE, JSON.stringify(estado));
}

export function borrarEstado(almacen: Almacen): void {
  almacen.removeItem(CLAVE);
}
