import { useEffect, useRef, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";

import { InputField, type InputFieldStatus } from "../../molecules/InputField";
import { Button } from "../../atoms/Button";
import "./RegistrationForm.scss";

export type RegistrationFormValues = {
  id: string;
  name: string;
  description: string;
  logo: string;
  releaseDate: string; // yyyy-mm-dd
  reviewDate: string;  // yyyy-mm-dd
};

type Props = {
  defaultValues?: Partial<RegistrationFormValues>;
  onSubmit: (values: RegistrationFormValues) => Promise<void> | void;
  onReset?: () => void;
  /** true si el ID está disponible, false si está ocupado */
  verifyIdAvailable?: (id: string) => Promise<boolean>;
  className?: string;
  /** Título del formulario (opcional) */
  title?: string;
  /** Modo de edición - no verifica ID si no cambió */
  isEditMode?: boolean;
};

/* ===== Helpers Fecha (sin líos de TZ) ===== */
function parseISODate(iso: string) { const [y,m,d] = iso.split("-").map(Number); return new Date(y,(m||1)-1,(d||1)); }
function toISODate(d: Date) { const y=d.getFullYear(); const m=String(d.getMonth()+1).padStart(2,"0"); const da=String(d.getDate()).padStart(2,"0"); return `${y}-${m}-${da}`; }
function todayISO() { return toISODate(new Date()); }
function addYearsISO(iso: string, years: number) { const d=parseISODate(iso); d.setFullYear(d.getFullYear()+years); return toISODate(d); }

type IdStatus = "idle" | "checking" | "ok" | "taken" | "error";

export function RegistrationForm({
  defaultValues,
  onSubmit,
  onReset,
  verifyIdAvailable,
  className,
  title,
  isEditMode = false,
}: Props) {
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    getFieldState,
    setError,
    clearErrors,
    watch,
    formState: { errors, isValid, isSubmitting, isValidating },
    reset,
  } = useForm<RegistrationFormValues>({
    mode: "onChange",
    defaultValues: { id:"", name:"", description:"", logo:"", releaseDate:"", reviewDate:"", ...defaultValues },
  });

  /* ===== Auto: reviewDate = releaseDate + 1 año (sin validar al limpiar) ===== */
  const release = watch("releaseDate");
  useEffect(() => {
    if (!release) {
      setValue("reviewDate", "", { shouldValidate: false, shouldDirty: false });
      return;
    }
    setValue("reviewDate", addYearsISO(release, 1), { shouldValidate: true });
  }, [release, setValue]);

  /* ===== Debounce verificación de ID (solo cuando el ID CAMBIA) ===== */
  const [idStatus, setIdStatus] = useState<IdStatus>("idle");
  const [isIdPending, setIsIdPending] = useState(false); // Estado para rastrear verificación pendiente
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevIdRef = useRef<string>("");         // último ID procesado (recortado)
  const inFlightIdRef = useRef<string | null>(null); // ID que se está verificando ahora
  const verifyRef = useRef<Props["verifyIdAvailable"]>(verifyIdAvailable); // función estable
  const originalIdRef = useRef<string>(defaultValues?.id || ""); // ID original en modo edición
  useEffect(() => { verifyRef.current = verifyIdAvailable; }, [verifyIdAvailable]);

  const idValue = watch("id");

  const runIdCheck = async (raw: string) => {
    const fn = verifyRef.current;
    if (!fn) return;

    const value = (raw ?? "").trim();

    // En modo edición, no verificar si el ID no cambió del original
    if (isEditMode && value === originalIdRef.current) {
      setIdStatus("ok");
      setIsIdPending(false);
      clearErrors("id");
      prevIdRef.current = value;
      return;
    }

    // No llames a la API si falla lo básico
    const basicInvalid = !value || value.length < 3 || value.length > 10 || !/^[A-Za-z0-9_-]+$/.test(value);
    if (basicInvalid) {
      setIdStatus("idle");
      setIsIdPending(false);
      const fs = getFieldState("id");
      if (fs.error?.type === "unique") clearErrors("id");
      // Resetear el estado de procesado para permitir verificación futura
      prevIdRef.current = "";
      return;
    }

    // Evita duplicate work: si ya estamos chequeando ESTE mismo valor, no dispares otra vez
    if (inFlightIdRef.current === value) return;

    inFlightIdRef.current = value;
    setIdStatus("checking");
    setIsIdPending(true);

    try {
      const available = await fn(value);
      // si el usuario ya cambió a otro valor, ignora el resultado tardío
      if (inFlightIdRef.current !== value) return;

      if (!available) {
        setIdStatus("taken");
        setIsIdPending(false);
        setError("id", { type: "unique", message: "Este ID ya existe" });
      } else {
        setIdStatus("ok");
        setIsIdPending(false);
        const fs = getFieldState("id");
        if (fs.error?.type === "unique") clearErrors("id");
      }
    } catch {
      if (inFlightIdRef.current !== value) return;
      setIdStatus("error");
      setIsIdPending(false);
      setError("id", { type: "unique", message: "No se pudo verificar el ID" });
    } finally {
      // marcamos ese valor como "ya verificado"
      if (inFlightIdRef.current === value) {
        prevIdRef.current = value;
        inFlightIdRef.current = null;
      }
    }
  };

  useEffect(() => {
    const trimmed = (idValue ?? "").trim();
    const isValidFormat = trimmed && trimmed.length >= 3 && trimmed.length <= 10 && /^[A-Za-z0-9_-]+$/.test(trimmed);

    // Resetear estado cuando el campo pasa de válido a inválido o viceversa
    if (!isValidFormat && (idStatus === "taken" || idStatus === "error" || idStatus === "ok")) {
      setIdStatus("idle");
      setIsIdPending(false);
      clearErrors("id");
    }

    // 👉 salir SI NO cambió realmente el ID (evita re-disparar al tocar otros campos)
    if (trimmed === prevIdRef.current) return;

    // Activar estado pendiente inmediatamente si el ID cambió y es válido
    if (isValidFormat && trimmed !== prevIdRef.current) {
      setIsIdPending(true);
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    // debounce puro: solo programa verificación si el ID cambió
    debounceRef.current = setTimeout(() => runIdCheck(trimmed), 500);

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
    // ⚠️ Dependemos SOLO del valor del ID: si cambia otro campo, esto NO corre
  }, [idValue]); // <- SOLO idValue

  /* ===== Registro ID: solo reglas locales (la verificación async se maneja por separado) ===== */
  const idReg = register("id", {
    required: "Este campo es requerido",
    minLength: { value: 3, message: "Mínimo 3 caracteres" },
    maxLength: { value: 10, message: "Máximo 10 caracteres" },
    pattern: { value: /^[A-Za-z0-9_-]+$/, message: "Solo letras, números, guion y guion bajo" },
    // Removemos la validación async de aquí para evitar duplicados
  });

  /* ===== Mapeo de estado visual del input ===== */
  const idFieldState = getFieldState("id");
  const visualStatus: InputFieldStatus =
    idStatus === "checking" ? "loading"
    : idStatus === "taken" || idStatus === "error" ? "error"
    : idStatus === "ok" && !idFieldState.error ? "success"
    : undefined;

  // Mensaje de error: prioriza el error del estado interno sobre el de react-hook-form
  const errorMessage = 
    idStatus === "taken" ? "Este ID ya existe"
    : idStatus === "error" ? "No se pudo verificar el ID"
    : errors.id?.message;

  /* ===== Submit: solo delega (la validación ya se hizo con debounce) ===== */
  const submit: SubmitHandler<RegistrationFormValues> = async (data) => {
    await onSubmit(data);
  };

  return (
    <form className={["c-form", className].filter(Boolean).join(" ")} onSubmit={handleSubmit(submit)} noValidate>
      <h1 className="c-form__title">{title || (isEditMode ? "Editar Producto" : "Formulario de Registro")}</h1>

      <div className="c-form__grid">
        {/* ID */}
        <div className="c-form__field">
          <InputField
            label="ID"
            placeholder="Ej: abc-123"
            required
            requiredMark
            status={visualStatus}
            {...idReg}
            onBlur={(e) => {
              idReg.onBlur(e);
              // forzar verificación inmediata al salir del campo (solo si cambió)
              const value = (e.target as HTMLInputElement).value.trim();
              if (value !== prevIdRef.current) runIdCheck(value);
            }}
            error={errorMessage}
          />
        </div>

        {/* Nombre */}
        <div className="c-form__field">
          <InputField
            label="Nombre"
            placeholder="Tarjeta Crédito"
            required requiredMark
            //maxLength={100}
            {...register("name", {
              required: "Este campo es requerido",
              minLength: { value: 5, message: "Mínimo 5 caracteres" },
              maxLength: { value: 100, message: "Máximo 100 caracteres" },
            })}
            error={errors.name?.message}
          />
        </div>

        {/* Descripción */}
        <div className="c-form__field">
          <InputField
            label="Descripción"
            placeholder="Describe el producto"
            required requiredMark
           // maxLength={200}
            {...register("description", {
              required: "Este campo es requerido",
              minLength: { value: 10, message: "Mínimo 10 caracteres" },
              maxLength: { value: 200, message: "Máximo 200 caracteres" },
            })}
            error={errors.description?.message}
          />
        </div>

        {/* Logo */}
        <div className="c-form__field">
          <InputField
            label="Logo (URL)"
            placeholder="https://…"
            type="url"
            required requiredMark
            {...register("logo", {
              required: "Este campo es requerido",
              pattern: { value: /^https?:\/\/\S+$/i, message: "Ingresa una URL válida" },
            })}
            error={errors.logo?.message}
          />
        </div>

        {/* Fecha Liberación */}
        <div className="c-form__field">
          <InputField
            label="Fecha Liberación"
            type="date"
            required requiredMark
            {...register("releaseDate", {
              required: "Este campo es requerido",
              validate: { notPast: (value) => !value || value >= todayISO() || "La fecha debe ser igual o mayor a hoy" },
            })}
            error={errors.releaseDate?.message}
          />
        </div>

        {/* Fecha Revisión */}
        <div className="c-form__field">
          <InputField
            label="Fecha Revisión"
            type="date"
            disabled
            {...register("reviewDate", {
              validate: (value) => {
                const rel = getValues("releaseDate");
                if (!rel) return true;
                if (!value) return "Este campo es requerido";
                return value === addYearsISO(rel, 1)
                  ? true
                  : "La fecha debe ser exactamente 1 año después de la liberación";
              },
            })}
            error={errors.reviewDate?.message}
          />
        </div>
      </div>

      <div className="c-form__actions">
        <Button variant="secondary" type="button" onClick={() => { reset(); onReset?.(); }}>
          Reiniciar
        </Button>

        <Button
          variant="primary"
          type="submit"
          disabled={!isValid || isSubmitting || isValidating || idStatus === "checking" || idStatus === "taken" || idStatus === "error" || isIdPending}
          loading={isSubmitting}
        >
          Enviar
        </Button>
      </div>
    </form>
  );
}
