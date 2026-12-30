import { Dialogo } from "./Dialogo";
import { botonPrincipal, botonSecundario } from "./estilos";

interface Props {
  onConfirmar: () => void;
  onCerrar: () => void;
}

export function ConfirmarReinicio({ onConfirmar, onCerrar }: Props) {
  return (
    <Dialogo titulo="¿Reiniciar el cálculo?" onCerrar={onCerrar}>
      <p className="text-lg">
        Se eliminarán la factura, los comensales y todos los pagos
        personalizados. No se pueden recuperar.
      </p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" onClick={onCerrar} className={botonSecundario}>
          Cancelar
        </button>
        <button type="button" onClick={onConfirmar} className={botonPrincipal}>
          Reiniciar
        </button>
      </div>
    </Dialogo>
  );
}
