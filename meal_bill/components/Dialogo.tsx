"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

interface Props {
  titulo: string;
  onCerrar: () => void;
  children: ReactNode;
}

/** Modal nativo: el navegador gestiona el foco y la tecla Escape. */
export function Dialogo({ titulo, onCerrar, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();

  useEffect(() => {
    const origen = document.activeElement;
    if (!ref.current?.open) ref.current?.showModal();
    return () => {
      if (origen instanceof HTMLElement) origen.focus();
    };
  }, []);

  // En móvil se ancla arriba para que el teclado no tape los campos.
  return (
    <dialog
      ref={ref}
      aria-labelledby={idTitulo}
      onClose={onCerrar}
      className="mx-auto mt-3 max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto rounded-2xl bg-mantel p-5 text-tinta sm:my-auto sm:p-6"
    >
      <h2 id={idTitulo} className="mb-4 text-2xl font-semibold">
        {titulo}
      </h2>
      {children}
    </dialog>
  );
}
