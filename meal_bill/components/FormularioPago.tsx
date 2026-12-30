"use client";

import { useRef, useState, type FormEvent } from "react";
import { importeEditable } from "@/lib/numeros";
import type { DatosFormulario, Errores, Registro } from "@/lib/tipos";
import { Campo } from "./Campo";
import { Dialogo } from "./Dialogo";
import { botonPrincipal, botonSecundario } from "./estilos";

interface Props {
  registro: Registro | null;
  /** Devuelve los errores, o null si se ha guardado. */
  onGuardar: (datos: DatosFormulario) => Errores | null;
  onCerrar: () => void;
}

export function FormularioPago({ registro, onGuardar, onCerrar }: Props) {
  const formulario = useRef<HTMLFormElement>(null);
  const [errores, setErrores] = useState<Errores>({});
  const [datos, setDatos] = useState<DatosFormulario>({
    nombre: registro?.nombre ?? "",
    personas: String(registro?.personas ?? 1),
    comentario: registro?.comentario ?? "",
    total: registro ? importeEditable(registro.totalCentimos) : "",
  });

  function campo(nombre: keyof DatosFormulario) {
    return {
      name: nombre,
      value: datos[nombre],
      error: errores[nombre],
      onChange: (evento: { target: { value: string } }) => {
        setDatos({ ...datos, [nombre]: evento.target.value });
        setErrores({ ...errores, [nombre]: undefined });
      },
    };
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    const nuevos = onGuardar(datos);
    if (nuevos === null) return onCerrar();
    setErrores(nuevos);
    const primero = Object.keys(nuevos)[0];
    formulario.current
      ?.querySelector<HTMLInputElement>(`[name="${primero}"]`)
      ?.focus();
  }

  return (
    <Dialogo
      titulo={registro ? "Editar pago" : "Añadir pago"}
      onCerrar={onCerrar}
    >
      <form
        ref={formulario}
        onSubmit={enviar}
        noValidate
        className="flex flex-col gap-4"
      >
        <Campo etiqueta="Nombre" maxLength={60} required {...campo("nombre")} />
        <div className="grid grid-cols-2 items-start gap-3">
          <Campo
            etiqueta="Personas"
            inputMode="numeric"
            maxLength={4}
            required
            {...campo("personas")}
          />
          <Campo
            etiqueta="Total del grupo (€)"
            inputMode="decimal"
            maxLength={12}
            placeholder="0,00"
            required
            {...campo("total")}
          />
        </div>
        <Campo
          etiqueta="Comentario (opcional)"
          maxLength={200}
          {...campo("comentario")}
        />
        <div className="mt-1 grid grid-cols-2 gap-3">
          <button type="button" onClick={onCerrar} className={botonSecundario}>
            Cancelar
          </button>
          <button type="submit" className={botonPrincipal}>
            {registro ? "Guardar" : "Añadir"}
          </button>
        </div>
      </form>
    </Dialogo>
  );
}
