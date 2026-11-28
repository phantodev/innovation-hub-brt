import { FieldError, Input, Label, TextField } from "@heroui/react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode, Ref } from "react";
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";

import { fieldOutline, fieldOutlineAuth, formFieldLabelClassName } from "@/styles/field";

function FormFieldIcon({
  icon: Icon,
  children,
  iconMutedClassName = "text-gray-400",
}: {
  icon: LucideIcon;
  children: ReactNode;
  iconMutedClassName?: string;
}) {
  return (
    <div className="relative w-full">
      <Icon
        className={`pointer-events-none absolute left-4 top-1/2 z-10 size-4 -translate-y-1/2 ${iconMutedClassName}`}
        aria-hidden
      />
      {children}
    </div>
  );
}

type FormTextFieldProps<TFieldValues extends FieldValues> = {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label: ReactNode;
  type?: "text" | "email" | "password";
  placeholder?: string;
  icon?: LucideIcon;
  endContent?: ReactNode;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  isRequired?: boolean;
  minLength?: number;
  labelAddon?: ReactNode;
  inputRef?: Ref<HTMLInputElement>;
  formatValue?: (value: string) => string;
  /** Campos do login (nexu-field-input--auth) */
  tone?: "default" | "auth";
};

export function FormTextField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  type = "text",
  placeholder,
  icon,
  endContent,
  isDisabled = false,
  isReadOnly = false,
  isRequired = false,
  minLength,
  labelAddon,
  inputRef,
  formatValue,
  tone = "default",
}: FormTextFieldProps<TFieldValues>) {
  const outlineClass = tone === "auth" ? fieldOutlineAuth : fieldOutline;
  const labelClassName =
    tone === "auth" ? "text-xs font-semibold text-foreground" : formFieldLabelClassName;
  const iconMutedClassName = tone === "auth" ? "text-muted" : "text-gray-400";

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          isRequired={isRequired}
          fullWidth
          className="w-full"
          name={field.name}
          type={type}
          value={field.value ?? ""}
          minLength={minLength}
          isDisabled={isDisabled}
          isReadOnly={isReadOnly}
          isInvalid={fieldState.invalid}
          onBlur={field.onBlur}
          onChange={(value) => {
            field.onChange(formatValue ? formatValue(String(value ?? "")) : value);
          }}
        >
          {labelAddon ? (
            <div className="mb-2 flex w-full items-center justify-between">
              <Label className={labelClassName}>{label}</Label>
              {labelAddon}
            </div>
          ) : (
            <Label className={labelClassName}>{label}</Label>
          )}

          {icon ? (
            <FormFieldIcon icon={icon} iconMutedClassName={iconMutedClassName}>
              <Input
                ref={inputRef}
                fullWidth
                variant="secondary"
                className={`${outlineClass} ${tone === "auth" ? "bg-[var(--ih-panel)]" : ""} pl-11 ${endContent ? "pr-11" : ""} ${isReadOnly && tone !== "auth" ? "bg-gray-50" : ""}`}
                placeholder={placeholder}
              />
              {endContent ? (
                <div className="pointer-events-none absolute right-4 top-1/2 z-10 -translate-y-1/2">
                  {endContent}
                </div>
              ) : null}
            </FormFieldIcon>
          ) : (
            <div className="relative w-full">
              <Input
                ref={inputRef}
                fullWidth
                variant="secondary"
                className={`${outlineClass} ${tone === "auth" ? "bg-[var(--ih-panel)]" : ""} ${endContent ? "pr-11" : ""} ${isReadOnly && tone !== "auth" ? "bg-gray-50" : ""}`}
                placeholder={placeholder}
              />
              {endContent ? (
                <div className="pointer-events-none absolute right-4 top-1/2 z-10 -translate-y-1/2">
                  {endContent}
                </div>
              ) : null}
            </div>
          )}

          <FieldError>
            {fieldState.error?.message ? (
              <span role="alert">{fieldState.error.message}</span>
            ) : null}
          </FieldError>
        </TextField>
      )}
    />
  );
}
