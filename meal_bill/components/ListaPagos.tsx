import { formatearImporte } from "@/lib/numeros";
import type { Registro } from "@/lib/tipos";

interface Props {
  registros: Registro[];
  /** Falso si aún no hay una factura y unos comensales con los que validar. */
  editable: boolean;
  onEditar: (registro: Registro) => void;
  onEliminar: (id: number) => void;
}

const accion =
  "min-h-11 rounded-lg px-3 font-medium underline decoration-borde underline-offset-4 hover:bg-rosado disabled:cursor-not-allowed disabled:text-suave disabled:no-underline";

export function ListaPagos({
  registros,
  editable,
  onEditar,
  onEliminar,
}: Props) {
  if (registros.length === 0) {
    return (
      <p className="text-lg text-suave">
        Añade aquí a quien prefiera pagar solo lo suyo. El resto se reparte a
        partes iguales.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-borde/40 rounded-xl bg-white">
      {registros.map((registro) => (
        <li key={registro.id} className="px-4 pt-3.5 pb-1.5">
          <div className="flex items-baseline justify-between gap-4 text-xl font-semibold">
            <h3 className="min-w-0 wrap-anywhere">{registro.nombre}</h3>
            <p className="shrink-0 tabular-nums">
              {formatearImporte(registro.totalCentimos)}
            </p>
          </div>
          {registro.comentario && (
            <p className="mt-0.5 wrap-anywhere">{registro.comentario}</p>
          )}
          <div className="flex items-center justify-between gap-2">
            <p className="text-suave">
              {registro.personas}{" "}
              {registro.personas === 1 ? "persona" : "personas"}
            </p>
            <div className="-mr-3 flex">
              <button
                type="button"
                className={accion}
                disabled={!editable}
                aria-label={`Editar ${registro.nombre}`}
                onClick={() => onEditar(registro)}
              >
                Editar
              </button>
              <button
                type="button"
                className={accion}
                aria-label={`Eliminar ${registro.nombre}`}
                onClick={() => onEliminar(registro.id)}
              >
                Eliminar
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
