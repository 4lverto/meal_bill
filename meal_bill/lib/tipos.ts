export interface Registro {
  id: number;
  nombre: string;
  personas: number;
  comentario: string;
  /** Importe total del grupo, en céntimos enteros. */
  totalCentimos: number;
}

/**
 * Estado completo de la aplicación. La factura y los comensales se guardan tal
 * como se escriben, para que editar el campo nunca altere lo tecleado.
 */
export interface Estado {
  facturaTexto: string;
  comensalesTexto: string;
  registros: Registro[];
}

export const ESTADO_INICIAL: Estado = {
  facturaTexto: "",
  comensalesTexto: "",
  registros: [],
};

/** Valores del formulario, todavía sin validar. */
export interface DatosFormulario {
  nombre: string;
  personas: string;
  comentario: string;
  total: string;
}

export type Errores = Partial<Record<keyof DatosFormulario, string>>;
