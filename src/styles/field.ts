/** Estados de foco compartilhados por campos do sistema */
const fieldFocus =
  "hover:bg-white focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/20";

/** Erro: borda/anel danger, inclusive no foco — não misturar com accent */
const fieldInvalid =
  "aria-invalid:border-danger aria-invalid:focus-visible:border-danger aria-invalid:focus-visible:ring-danger/20 data-invalid:border-danger data-invalid:focus-visible:border-danger data-invalid:focus-visible:ring-danger/20";

/** Raio padrão — inputs, selects e buscas */
export const fieldRadius = "rounded-xl";

/** Overlay do Select/Autocomplete — HeroUI default é ~32px (3xl) */
export const fieldPopover = "rounded-lg";

/** Popover do Select CMS / auth — fundo inset azul (ver style.css) */
export const fieldPopoverAuth = "nexu-select-popover-auth rounded-lg";

/** Switch em painéis escuros — trilho inativo azul inset (ver style.css). */
export const fieldSwitchAuth = "nexu-switch-auth";

const fieldShell = `${fieldRadius} border border-gray-200 bg-white shadow-none ${fieldFocus} ${fieldInvalid}`;

/** Input HeroUI (formulários, header) — ver .nexu-field-input em style.css */
export const fieldOutline = `nexu-field-input h-12 min-h-12 w-full ${fieldShell} px-4 text-sm`;

/** Login — mesmas classes dos filtros Requisitos (ih-form-fields + regra .auth-page-shell em style.css) */
export const fieldOutlineAuth = `nexu-field-input nexu-field-input--auth ih-field-surface auth-login-field h-12 min-h-12 w-full ${fieldRadius} border border-[var(--ih-border)] bg-[var(--ih-panel)] px-4 text-sm font-normal text-[var(--ih-text)] shadow-none placeholder:text-[var(--field-placeholder)] ${fieldInvalid}`;

/** Painel alinhado aos inputs auth (ex.: toggle de status em formulário escuro). */
export const fieldAuthInsetPanel = `nexu-field-panel--auth flex min-h-12 items-center justify-between gap-4 ${fieldRadius} border border-white/14 bg-[var(--field-inset)] px-4 py-3`;

/** TextArea — altura por linhas */
export const fieldOutlineMultiline = `w-full ${fieldShell} px-4 py-3 text-sm`;

/** TextArea no mesmo azul dos inputs de login */
export const fieldOutlineAuthMultiline = `textarea nexu-field-textarea--auth w-full ${fieldRadius} border px-4 py-3 text-sm text-white shadow-none placeholder:text-white/50 ${fieldInvalid}`;

/** Select.Trigger — ver .nexu-select-trigger em style.css */
export const fieldSelectTrigger = `nexu-select-trigger relative inline-flex h-12 min-h-12 w-full ${fieldShell} px-4 pr-10 text-sm`;

/** Select CMS / login — fundo inset azul */
export const fieldSelectTriggerAuth = `nexu-select-trigger nexu-select-trigger--auth relative inline-flex h-12 min-h-12 w-full ${fieldRadius} border px-4 pr-10 text-sm text-white shadow-none ${fieldInvalid}`;

/**
 * HeroUI Select.Value defaults to `text-base sm:text-sm` (16px on mobile).
 * Popover/ListBox items use `text-sm` — force the same size on the selected value.
 */
export const fieldSelectValue =
  "min-w-0 flex-1 truncate text-left text-sm! leading-none whitespace-nowrap";

/** Select de organização nas toolbars — texto longo (“Todas as organizadoras”) */
export const filterSelectOrganizationClassName =
  "w-full min-w-[13rem] sm:min-w-[15rem] sm:w-60";

/** SearchField.Group em toolbars */
export const filterSearchFieldGroupClassName = `nexu-search-field-group h-12 min-h-12 w-full ${fieldShell}`;

export const filterSearchFieldInputClassName =
  "w-full min-w-0 text-sm leading-none";

/** NumberField.Group */
export const numberFieldGroupClassName = `nexu-number-field-group h-12 min-h-12 w-full ${fieldShell} inline-flex items-center overflow-hidden`;

export const numberFieldInputClassName =
  "flex-1 border-0 bg-transparent px-4 text-sm leading-none shadow-none outline-none";

/** DateField.Group em DatePicker */
export const dateFieldGroupClassName = `nexu-date-field-group h-12 min-h-12 w-full ${fieldShell} inline-flex items-center overflow-hidden px-2`;

export const dateFieldInputClassName =
  "flex-1 border-0 bg-transparent px-2 text-sm leading-none shadow-none outline-none";

/** DatePicker em formulários CMS / auth — fundo inset azul (ver style.css) */
export const dateFieldGroupAuthClassName = `nexu-date-field-group--auth nexu-date-field-group h-12 min-h-12 w-full ${fieldRadius} border text-white shadow-none inline-flex items-center overflow-hidden px-2 ${fieldInvalid}`;

export const dateFieldInputAuthClassName =
  "flex-1 border-0 bg-transparent px-2 text-sm leading-none text-white shadow-none outline-none";

/** DateRangePicker — datas compactas à esquerda, calendário à direita */
export const dateRangeFieldGroupClassName = `nexu-date-range-field-group h-12 min-h-12 w-full ${fieldShell} inline-flex items-center justify-between gap-2 overflow-hidden px-3`;

export const dateRangeFieldInputClassName =
  "w-auto flex-none border-0 bg-transparent px-0 text-sm leading-none shadow-none outline-none";

/** Label padrão de campos em formulários. */
export const formFieldLabelClassName = "text-sm font-medium text-foreground";
