"use client";

import { useState } from "react";
import { calcularResumen } from "@/lib/calculo";
import {
  formatearImporte,
  parsearImporte,
  parsearPersonas,
} from "@/lib/numeros";
import { eliminarRegistro, guardarRegistro } from "@/lib/registros";
import type { DatosFormulario, Registro } from "@/lib/tipos";
import { actualizar, reiniciar, useEstado } from "@/lib/useEstado";
import { Campo } from "./Campo";
import { ConfirmarReinicio } from "./ConfirmarReinicio";
import { botonPrincipal, botonSecundario } from "./estilos";
import { FormularioPago } from "./FormularioPago";
import { ListaPagos } from "./ListaPagos";
import { ResumenReparto } from "./ResumenReparto";

type DialogoAbierto =
  | { tipo: "pago"; registro: Registro | null }
  | { tipo: "reinicio" }
  | null;

export function MealBill() {
  const { facturaTexto, comensalesTexto, registros } = useEstado();
  const [dialogo, setDialogo] = useState<DialogoAbierto>(null);
  const cerrar = () => setDialogo(null);

  const factura = parsearImporte(facturaTexto) || null; // 0 no es válido
  const comensales = parsearPersonas(comensalesTexto);
  const resumen =
    factura !== null && comensales !== null
      ? calcularResumen(factura, comensales, registros)
      : null;

  let errorFactura: string | undefined;
  if (facturaTexto.trim() !== "" && factura === null) {
    errorFactura = "Escribe un importe mayor que cero, por ejemplo 84,50.";
  } else if (resumen && resumen.facturaRestante < 0) {
    errorFactura = `Los pagos personalizados suman ${formatearImporte(resumen.totalPersonalizado)}, más que la factura.`;
  }

  let errorComensales: string | undefined;
  if (comensalesTexto.trim() !== "" && comensales === null) {
    errorComensales = "Escribe un número entero mayor que cero.";
  } else if (resumen && resumen.comensalesRestantes < 0) {
    errorComensales = `Los pagos personalizados incluyen a ${resumen.personasPersonalizadas} personas, más que los comensales.`;
  }

  function guardar(datos: DatosFormulario, registro: Registro | null) {
    if (factura === null || comensales === null) {
      return { total: "Revisa la factura y los comensales." };
    }
    const resultado = guardarRegistro(
      registros,
      datos,
      { facturaOriginal: factura, comensalesOriginales: comensales },
      registro?.id,
    );
    if (!resultado.ok) return resultado.errores;
    actualizar({ registros: resultado.registros });
    return null;
  }

  return (
    <main className="mx-auto grid max-w-md gap-6 px-4 py-5 md:max-w-5xl md:grid-cols-2 md:items-start md:gap-10 md:px-8 md:py-10">
      <div className="grid gap-5 md:sticky md:top-10">
        <h1 className="text-2xl font-bold text-vino">Meal Bill</h1>
        <section
          aria-label="Configuración inicial"
          className="grid grid-cols-2 items-start gap-3"
        >
          <Campo
            etiqueta="Factura total (€)"
            inputMode="decimal"
            maxLength={12}
            placeholder="0,00"
            value={facturaTexto}
            error={errorFactura}
            onChange={(e) => actualizar({ facturaTexto: e.target.value })}
          />
          <Campo
            etiqueta="Comensales"
            inputMode="numeric"
            maxLength={4}
            placeholder="0"
            value={comensalesTexto}
            error={errorComensales}
            onChange={(e) => actualizar({ comensalesTexto: e.target.value })}
          />
        </section>
        <ResumenReparto resumen={resumen} />
      </div>

      <div className="grid gap-4 md:pt-13">
        <h2 className="text-2xl font-semibold">Pagos personalizados</h2>
        <ListaPagos
          registros={registros}
          editable={resumen !== null}
          onEditar={(registro) => setDialogo({ tipo: "pago", registro })}
          onEliminar={(id) =>
            actualizar({ registros: eliminarRegistro(registros, id) })
          }
        />
        <button
          type="button"
          className={botonPrincipal}
          disabled={resumen === null}
          aria-describedby={resumen === null ? "ayuda-anadir" : undefined}
          onClick={() => setDialogo({ tipo: "pago", registro: null })}
        >
          Añadir pago
        </button>
        {resumen === null && (
          <p id="ayuda-anadir" className="text-suave">
            Indica primero la factura y los comensales.
          </p>
        )}
        <button
          type="button"
          className={`${botonSecundario} mt-4`}
          onClick={() => setDialogo({ tipo: "reinicio" })}
        >
          REINICIAR CÁLCULO
        </button>
      </div>

      {dialogo?.tipo === "pago" && (
        <FormularioPago
          registro={dialogo.registro}
          onGuardar={(datos) => guardar(datos, dialogo.registro)}
          onCerrar={cerrar}
        />
      )}
      {dialogo?.tipo === "reinicio" && (
        <ConfirmarReinicio
          onConfirmar={() => {
            reiniciar();
            cerrar();
          }}
          onCerrar={cerrar}
        />
      )}
    </main>
  );
}
