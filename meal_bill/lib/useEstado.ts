"use client";

import { useSyncExternalStore } from "react";
import {
  borrarEstado,
  cargarEstado,
  CLAVE,
  guardarEstado,
} from "./persistencia.ts";
import { ESTADO_INICIAL, type Estado } from "./tipos.ts";

// El HTML estático se genera sin localStorage: useSyncExternalStore usa el
// estado inicial al hidratar y, justo después, el que haya guardado.
let actual: Estado | null = null;
const oyentes = new Set<() => void>();

function leer(): Estado {
  if (actual === null) {
    try {
      actual = cargarEstado(window.localStorage);
    } catch {
      actual = ESTADO_INICIAL; // Almacenamiento bloqueado por el navegador.
    }
  }
  return actual;
}

function publicar(estado: Estado, persistir: () => void) {
  actual = estado;
  try {
    persistir();
  } catch {
    // Sin almacenamiento la aplicación sigue funcionando en memoria.
  }
  oyentes.forEach((avisar) => avisar());
}

export function actualizar(cambios: Partial<Estado>) {
  const estado = { ...leer(), ...cambios };
  publicar(estado, () => guardarEstado(window.localStorage, estado));
}

export function reiniciar() {
  publicar(ESTADO_INICIAL, () => borrarEstado(window.localStorage));
}

function suscribir(avisar: () => void) {
  // Mantiene sincronizadas dos pestañas abiertas a la vez.
  const alCambiarFuera = (evento: StorageEvent) => {
    if (evento.key !== CLAVE && evento.key !== null) return;
    actual = null;
    avisar();
  };
  oyentes.add(avisar);
  window.addEventListener("storage", alCambiarFuera);
  return () => {
    oyentes.delete(avisar);
    window.removeEventListener("storage", alCambiarFuera);
  };
}

export function useEstado(): Estado {
  return useSyncExternalStore(suscribir, leer, () => ESTADO_INICIAL);
}
