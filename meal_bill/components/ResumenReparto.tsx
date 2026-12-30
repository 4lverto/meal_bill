import type { Resumen } from "@/lib/calculo";
import { formatearImporte, formatearPrecio } from "@/lib/numeros";

const MAXIMO_PLATOS = 40;
const fila = "flex flex-wrap items-baseline justify-between gap-x-4 text-lg";

interface Props {
  /** null mientras la factura o los comensales no sean válidos. */
  resumen: Resumen | null;
}

export function ResumenReparto({ resumen }: Props) {
  const precio = resumen?.precioPorPersona ?? null;
  const sinAsignar =
    resumen !== null &&
    resumen.comensalesRestantes === 0 &&
    resumen.facturaRestante > 0;
  const cerrado =
    resumen !== null &&
    resumen.comensalesRestantes === 0 &&
    resumen.facturaRestante === 0;

  return (
    <section
      aria-label="Resumen del reparto"
      className="rounded-3xl bg-vino p-5 text-white sm:p-7"
    >
      <div aria-live="polite" aria-atomic="true">
        <h2 className="text-lg text-rosado">Precio por persona</h2>
        <p
          className={`mt-1 leading-none font-bold tracking-tight wrap-anywhere tabular-nums ${
            precio !== null && precio >= 1_000_00
              ? "text-5xl sm:text-6xl"
              : "text-7xl sm:text-8xl"
          }`}
        >
          {precio === null ? "—" : formatearPrecio(precio)}
        </p>
      </div>

      {resumen && <Platos resumen={resumen} />}

      <dl className="mt-5 grid gap-1">
        <div className={fila}>
          <dt className="text-rosado">Comensales restantes</dt>
          <dd className="text-2xl font-semibold tabular-nums">
            {resumen?.comensalesRestantes ?? "—"}
          </dd>
        </div>
        <div className={fila}>
          <dt className="text-rosado">Factura restante</dt>
          <dd className="text-2xl font-semibold tabular-nums">
            {resumen ? formatearImporte(resumen.facturaRestante) : "—"}
          </dd>
        </div>
      </dl>

      {sinAsignar && (
        <p
          role="alert"
          className="mt-5 rounded-lg bg-mostaza px-4 py-3 font-medium text-tinta"
        >
          Quedan {formatearImporte(resumen.facturaRestante)} sin asignar y no
          hay comensales para repartirlos. Ajusta algún pago personalizado.
        </p>
      )}
      {cerrado && (
        <p className="mt-5 text-lg text-rosado">
          Cuenta cerrada: todo está asignado.
        </p>
      )}
    </section>
  );
}

/** Un plato por comensal: lleno si comparte, mostaza si paga aparte. */
function Platos({ resumen }: { resumen: Resumen }) {
  const { comensalesRestantes, personasPersonalizadas } = resumen;
  const total = comensalesRestantes + personasPersonalizadas;
  if (comensalesRestantes < 0 || total > MAXIMO_PLATOS) return null;

  return (
    <div className="mt-6">
      <div aria-hidden="true" className="flex flex-wrap gap-1.5">
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={`size-6 rounded-full border-5 transition-colors duration-300 ${
              i < comensalesRestantes
                ? "border-white bg-rosado"
                : "border-mostaza bg-vino"
            }`}
          />
        ))}
      </div>
      {personasPersonalizadas > 0 && (
        <p className="mt-2 text-rosado">
          {comensalesRestantes}{" "}
          {comensalesRestantes === 1 ? "comparte" : "comparten"},{" "}
          <span className="text-mostaza">
            {personasPersonalizadas}{" "}
            {personasPersonalizadas === 1 ? "paga" : "pagan"} aparte
          </span>
        </p>
      )}
    </div>
  );
}
