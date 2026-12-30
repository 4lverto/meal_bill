import type { Registro } from "./tipos.ts";

export interface Resumen {
  totalPersonalizado: number;
  personasPersonalizadas: number;
  facturaRestante: number;
  comensalesRestantes: number;
  /** Céntimos por persona sin redondear; null si no se puede repartir. */
  precioPorPersona: number | null;
}

export function sumarRegistros(registros: Registro[]) {
  let totalPersonalizado = 0;
  let personasPersonalizadas = 0;
  for (const registro of registros) {
    totalPersonalizado += registro.totalCentimos;
    personasPersonalizadas += registro.personas;
  }
  return { totalPersonalizado, personasPersonalizadas };
}

export function calcularResumen(
  facturaOriginal: number,
  comensalesOriginales: number,
  registros: Registro[],
): Resumen {
  const sumas = sumarRegistros(registros);
  const facturaRestante = facturaOriginal - sumas.totalPersonalizado;
  const comensalesRestantes =
    comensalesOriginales - sumas.personasPersonalizadas;
  return {
    ...sumas,
    facturaRestante,
    comensalesRestantes,
    precioPorPersona:
      comensalesRestantes > 0 && facturaRestante >= 0
        ? facturaRestante / comensalesRestantes
        : null,
  };
}
