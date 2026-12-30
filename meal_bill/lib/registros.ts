import { sumarRegistros } from "./calculo.ts";
import {
  formatearImporte,
  parsearImporte,
  parsearPersonas,
} from "./numeros.ts";
import type { DatosFormulario, Errores, Registro } from "./tipos.ts";

export type Resultado =
  | { ok: true; registros: Registro[] }
  | { ok: false; errores: Errores };

interface Limites {
  facturaOriginal: number;
  comensalesOriginales: number;
}

/**
 * Valida el formulario y devuelve la lista resultante. Con `idEditado`
 * sustituye ese registro, cuyos valores anteriores no cuentan en los límites.
 */
export function guardarRegistro(
  registros: Registro[],
  datos: DatosFormulario,
  { facturaOriginal, comensalesOriginales }: Limites,
  idEditado: number | null = null,
): Resultado {
  const otros = sumarRegistros(registros.filter((r) => r.id !== idEditado));
  const personasLibres = Math.max(
    0,
    comensalesOriginales - otros.personasPersonalizadas,
  );
  const importeLibre = Math.max(0, facturaOriginal - otros.totalPersonalizado);

  const errores: Errores = {};
  const nombre = datos.nombre.trim();
  const personas = parsearPersonas(datos.personas);
  const totalCentimos = parsearImporte(datos.total);

  if (nombre === "") {
    errores.nombre = "Escribe un nombre.";
  }
  if (personas === null) {
    errores.personas = "Escribe un número entero mayor que cero.";
  } else if (personas > personasLibres) {
    errores.personas =
      personasLibres === 0
        ? "No quedan comensales por asignar."
        : personasLibres === 1
          ? "Solo queda 1 comensal por asignar."
          : `Solo quedan ${personasLibres} comensales por asignar.`;
  }
  if (totalCentimos === null) {
    errores.total = "Escribe un importe válido, por ejemplo 35,50.";
  } else if (totalCentimos > importeLibre) {
    errores.total =
      importeLibre === 0
        ? "No queda dinero por asignar en la factura."
        : `Supera lo que queda de la factura: ${formatearImporte(importeLibre)}.`;
  }

  if (
    personas === null ||
    totalCentimos === null ||
    Object.keys(errores).length > 0
  ) {
    return { ok: false, errores };
  }

  const nuevo: Registro = {
    id: idEditado ?? Math.max(0, ...registros.map((r) => r.id)) + 1,
    nombre,
    personas,
    comentario: datos.comentario.trim(),
    totalCentimos,
  };
  return {
    ok: true,
    registros:
      idEditado === null
        ? [...registros, nuevo]
        : registros.map((r) => (r.id === idEditado ? nuevo : r)),
  };
}

export function eliminarRegistro(registros: Registro[], id: number) {
  return registros.filter((r) => r.id !== id);
}
