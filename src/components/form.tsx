"use client";

import { useFormStatus } from "react-dom";
import type { ActionState } from "@/lib/validation";
import { useI18n } from "@/i18n/client";

export function SubmitButton({ children, className = "btn-primary", pendingText, name, value, formNoValidate }: { children: React.ReactNode; className?: string; pendingText?: string; name?: string; value?: string; formNoValidate?: boolean }) {
  const { pending } = useFormStatus();
  const { t } = useI18n();
  return (
    <button type="submit" className={className} disabled={pending} name={name} value={value} formNoValidate={formNoValidate} aria-busy={pending}>
      {pending ? pendingText ?? t("c.saving") : children}
    </button>
  );
}

export function FormMessage({ state }: { state: ActionState }) {
  const { tm } = useI18n();
  if (!state?.message) return null;
  const ok = state.ok;
  return (
    <div role={ok ? "status" : "alert"} className={`rounded-[4px] border px-4 py-3 text-sm ${ok ? "border-green-200 bg-green-50 text-green-900" : "border-red-200 bg-red-50 text-red-800"}`}>
      {tm(state.message)}
    </div>
  );
}

export function FieldError({ state, name }: { state?: ActionState; name: string }) {
  const { tm } = useI18n();
  const err = state?.errors?.[name];
  return err ? <p id={`f-${name}-err`} className="error">{tm(err)}</p> : null;
}

type FieldProps = {
  label: string; name: string; state?: ActionState; hint?: string; required?: boolean; defaultValue?: string | number | null;
  type?: string; placeholder?: string; as?: "input" | "textarea" | "select"; rows?: number; options?: readonly { value: string; label: string }[];
  className?: string; min?: string | number; max?: string | number; step?: string; autoComplete?: string; dir?: "rtl" | "ltr" | "auto"; lang?: string;
};

export function Field({ label, name, state, hint, required, defaultValue, type = "text", placeholder, as = "input", rows = 4, options, className, min, max, step, autoComplete, dir, lang }: FieldProps) {
  const { t, tm } = useI18n();
  const err = state?.errors?.[name];
  const value = state?.values?.[name] ?? (defaultValue ?? "");
  const id = `f-${name}`;
  const common = { id, name, required, dir, lang, "aria-invalid": err ? true : undefined, "aria-describedby": err ? `${id}-err` : hint ? `${id}-hint` : undefined, className: "input" } as const;
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label} {required && <span className="text-accent">*</span>}
      </label>
      {as === "textarea" ? (
        <textarea {...common} rows={rows} defaultValue={String(value)} placeholder={placeholder} key={String(value)} />
      ) : as === "select" ? (
        <select {...common} defaultValue={String(value)} key={String(value)}>
          <option value="">{t("c.select")}</option>
          {options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input {...common} type={type} defaultValue={String(value)} placeholder={placeholder} min={min} max={max} step={step} autoComplete={autoComplete} key={String(value)} />
      )}
      {err ? <p id={`${id}-err`} className="error">{tm(err)}</p> : hint ? <p id={`${id}-hint`} className="hint">{hint}</p> : null}
    </div>
  );
}

/** Button that asks for confirmation before submitting its form. */
export function ConfirmButton({ children, message, className = "btn-danger btn-sm", name, value }: { children: React.ReactNode; message: string; className?: string; name?: string; value?: string }) {
  const { pending } = useFormStatus();
  const { t } = useI18n();
  return (
    <button
      type="submit"
      name={name}
      value={value}
      className={className}
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {pending ? t("c.working") : children}
    </button>
  );
}
