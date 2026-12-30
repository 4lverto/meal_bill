import { useId, type ComponentProps } from "react";

interface Props extends Omit<ComponentProps<"input">, "id" | "className"> {
  etiqueta: string;
  error?: string;
}

export function Campo({ etiqueta, error, ...input }: Props) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {etiqueta}
      </label>
      <input
        {...input}
        id={id}
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="h-13 w-full rounded-lg border border-borde bg-white px-3.5 text-xl placeholder:text-suave aria-invalid:border-2 aria-invalid:border-error"
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-error">
          {error}
        </p>
      )}
    </div>
  );
}
