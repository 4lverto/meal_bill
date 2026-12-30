const MILES = /^[1-9]\d{0,2}(\.\d{3})+(,\d{0,2})?$/;
const SIMPLE = /^(\d+([.,]\d{0,2})?|[.,]\d{1,2})$/;

/**
 * Convierte un importe escrito a mano en céntimos enteros, sin pasar por
 * decimales. Admite "35", "35,5", "35.50", "1.234,56" y el símbolo €.
 * Devuelve null si no es un importe válido.
 */
export function parsearImporte(texto: string): number | null {
  const limpio = texto.replace(/[\s€]/g, "");
  let normalizado: string;
  if (MILES.test(limpio)) {
    normalizado = limpio.replaceAll(".", "").replace(",", ".");
  } else if (SIMPLE.test(limpio)) {
    normalizado = limpio.replace(",", ".");
  } else {
    return null;
  }
  const [euros, decimales = ""] = normalizado.split(".");
  const centimos = Number(euros + decimales.padEnd(2, "0"));
  return Number.isSafeInteger(centimos) ? centimos : null;
}

/** Entero positivo, o null si el texto no lo es. */
export function parsearPersonas(texto: string): number | null {
  const limpio = texto.trim();
  if (!/^\d+$/.test(limpio)) return null;
  const valor = Number(limpio);
  return valor > 0 && Number.isSafeInteger(valor) ? valor : null;
}

function formatear(unidades: number, decimales: number): string {
  const digitos = String(Math.abs(unidades)).padStart(decimales + 1, "0");
  const enteros = digitos
    .slice(0, -decimales)
    .replace(/\B(?=(\d{3})+$)/g, ".");
  const signo = unidades < 0 ? "-" : "";
  return `${signo}${enteros},${digitos.slice(-decimales)}\u00a0€`;
}

/** Importe exacto: 41500 → "415,00 €". */
export function formatearImporte(centimos: number): string {
  return formatear(centimos, 2);
}

/** Precio por persona con un decimal: 2766,67 → "27,7 €". Solo presentación. */
export function formatearPrecio(centimos: number): string {
  return formatear(Math.round(centimos / 10), 1);
}

/** Céntimos como texto editable: 3550 → "35,50", 3500 → "35". */
export function importeEditable(centimos: number): string {
  const euros = Math.floor(centimos / 100);
  const resto = centimos % 100;
  return resto === 0 ? `${euros}` : `${euros},${String(resto).padStart(2, "0")}`;
}
