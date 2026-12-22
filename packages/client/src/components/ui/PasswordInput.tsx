import { Eye, EyeOff } from "lucide-react";
import { forwardRef, useState, type ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { Input } from "./Input";

type PasswordInputProps = Omit<ComponentProps<typeof Input>, "type">;

/** Campo de contraseña (con `label`: el botón se alinea con el input debajo de la etiqueta) con botón para mostrar u ocultar lo escrito. Arranca oculta. */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  { className, ...props },
  ref,
) {
  const [visible, setVisible] = useState(false);
  const label = visible ? "Ocultar contraseña" : "Mostrar contraseña";

  return (
    <div className="relative">
      <Input ref={ref} type={visible ? "text" : "password"} className={cn("pr-14", className)} {...props} />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        aria-label={label}
        aria-pressed={visible}
        className="absolute right-1 top-[2.1rem] flex size-10 items-center justify-center rounded-lg text-text-muted transition-colors hover:text-text focus-visible:outline-2 focus-visible:outline-accent"
      >
        {visible ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
      </button>
    </div>
  );
});
