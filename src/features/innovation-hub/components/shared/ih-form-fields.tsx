import { Input, Label, ListBox, Select, TextArea, TextField } from "@heroui/react";
import type { KeyboardEventHandler, ReactNode } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";

import { cn } from "@/lib/cn";

export const ihLabelClassName = "text-xs font-semibold text-[var(--ih-text)]";

export const ihInputClassName = cn(
  "nexu-field-input ih-field-surface",
  "h-10 min-h-10 w-full rounded-lg border border-[var(--ih-border)]",
  "bg-[var(--ih-panel)] px-3 text-sm font-normal text-[var(--ih-text)] shadow-none",
);

export const ihTextAreaClassName = cn(
  "nexu-field-textarea ih-field-surface",
  "min-h-[6rem] w-full resize-y rounded-lg border border-[var(--ih-border)]",
  "bg-[var(--ih-panel)] px-3 py-2.5 text-sm font-normal leading-relaxed text-[var(--ih-text)] shadow-none",
);

export const ihSelectTriggerClassName =
  "h-10 min-h-10 w-full border border-[var(--ih-border)] bg-[var(--ih-panel)] shadow-none";

export type IhSelectOption = { id: string; label: string };

export function IhTextField({
  label,
  value,
  onChange,
  placeholder,
  autoFocus,
  type = "text",
  isDisabled,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  type?: "text" | "search";
  isDisabled?: boolean;
}) {
  return (
    <TextField
      className="w-full"
      value={value}
      isDisabled={isDisabled}
      onChange={(next) => onChange(String(next ?? ""))}
    >
      <Label className={ihLabelClassName}>{label}</Label>
      <Input
        type={type}
        fullWidth
        variant="secondary"
        autoFocus={autoFocus}
        className={ihInputClassName}
        placeholder={placeholder}
      />
    </TextField>
  );
}

export function IhTextAreaField({
  label,
  value,
  onChange,
  rows = 6,
  className,
  onKeyDown,
  placeholder,
  isDisabled,
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  className?: string;
  onKeyDown?: KeyboardEventHandler<HTMLTextAreaElement>;
  placeholder?: string;
  isDisabled?: boolean;
}) {
  return (
    <TextField
      className="w-full"
      value={value}
      onChange={(next) => onChange(String(next ?? ""))}
      isDisabled={isDisabled}
    >
      {label ? <Label className={ihLabelClassName}>{label}</Label> : null}
      <TextArea
        fullWidth
        variant="secondary"
        rows={rows}
        placeholder={placeholder}
        onKeyDown={onKeyDown}
        isDisabled={isDisabled}
        className={cn(ihTextAreaClassName, className)}
      />
    </TextField>
  );
}

export function IhSelectField<T extends string>({
  label,
  value,
  onChange,
  options,
  className,
  isDisabled,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: IhSelectOption[];
  className?: string;
  isDisabled?: boolean;
}) {
  return (
    <div className={cn("w-full", className)}>
      <Label className={ihLabelClassName}>{label}</Label>
      <Select
        className="mt-1.5 w-full"
        value={value}
        isDisabled={isDisabled}
        onChange={(key) => {
          if (key == null) return;
          onChange(String(key) as T);
        }}
      >
        <Select.Trigger className={ihSelectTriggerClassName}>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {options.map((option) => (
              <ListBox.Item key={option.id} id={option.id} textValue={option.label}>
                {option.label}
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
    </div>
  );
}

export function IhSearchField({
  value,
  onChange,
  placeholder,
  className,
  prefix,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
  prefix?: ReactNode;
}) {
  return (
    <div className={cn("relative w-full", className)}>
      {prefix}
      <TextField className="w-full" value={value} onChange={(next) => onChange(String(next ?? ""))}>
        <Input
          type="search"
          fullWidth
          variant="secondary"
          aria-label={placeholder}
          className={cn(ihInputClassName, prefix ? "pl-9" : undefined)}
          placeholder={placeholder}
        />
      </TextField>
    </div>
  );
}

export function IhRhfTextField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
}: {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label: string;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <IhTextField label={label} value={String(field.value ?? "")} onChange={field.onChange} />
      )}
    />
  );
}

export function IhRhfTextAreaField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  rows,
}: {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label: string;
  rows?: number;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <IhTextAreaField
          label={label}
          rows={rows}
          value={String(field.value ?? "")}
          onChange={field.onChange}
        />
      )}
    />
  );
}

export function IhRhfSelectField<TFieldValues extends FieldValues, TValue extends string>({
  control,
  name,
  label,
  options,
}: {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label: string;
  options: IhSelectOption[];
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <IhSelectField
          label={label}
          value={String(field.value ?? options[0]?.id ?? "") as TValue}
          onChange={field.onChange}
          options={options}
        />
      )}
    />
  );
}