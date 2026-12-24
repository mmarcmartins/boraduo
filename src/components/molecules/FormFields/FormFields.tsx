import {
  useId,
  useRef,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { AlertCircleIcon, SearchIcon } from "../../atoms/Icons";
import { GameChip } from "../../atoms/GameChip";
import { useI18n } from "../../../i18n";
import { cn } from "../../../utils/cn";

const FIELD_INPUT_CLASS =
  "w-full min-h-[46px] py-[10px] px-[14px] border-none bg-transparent text-white font-ui text-sm font-medium outline-none placeholder:text-muted placeholder:font-normal disabled:cursor-not-allowed";

export interface FieldShellProps {
  id: string;
  label?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  leadingIcon?: ReactNode;
  children: (ariaProps: {
    id: string;
    "aria-invalid"?: boolean;
    "aria-describedby"?: string;
    disabled?: boolean;
  }) => ReactNode;
  className?: string;
}

export function FieldShell({
  id,
  label,
  hint,
  error,
  disabled = false,
  leadingIcon,
  children,
  className = "",
}: FieldShellProps) {
  const { t } = useI18n();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-2 w-full", className)}>
      {label && (
        <label
          className="font-ui text-sm font-medium text-muted-light"
          htmlFor={id}
        >
          {label}
        </label>
      )}
      <div
        className={cn(
          "relative flex items-center bg-input-bg rounded-lg transition-[border-color,box-shadow,background-color] duration-[140ms] ease-[ease]",
          error
            ? "border-[1.5px] border-pink focus-within:border-pink focus-within:shadow-[0_0_0_2px_rgba(255,34,97,0.22)]"
            : "border border-blob focus-within:border-blue focus-within:shadow-[0_0_0_2px_rgba(76,169,255,0.2)]",
          disabled && "opacity-55 cursor-not-allowed",
        )}
      >
        {leadingIcon && (
          <span className="inline-flex items-center pl-3 text-muted shrink-0">
            {leadingIcon}
          </span>
        )}
        {children({
          id,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": describedBy,
          disabled,
        })}
        {error && (
          <span
            className="inline-flex items-center justify-center pr-3 text-pink shrink-0"
            title={t.forms.errorBadgeAria}
          >
            <AlertCircleIcon size={20} title={t.forms.errorBadgeAria} />
          </span>
        )}
      </div>
      {hint && !error && (
        <span id={hintId} className="font-ui text-xs text-muted">
          {hint}
        </span>
      )}
      {error && (
        <span
          id={errorId}
          className="font-ui text-xs font-medium text-pink"
          role="alert"
        >
          {error}
        </span>
      )}
    </div>
  );
}

export interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  hint?: string;
  error?: string;
  leadingIcon?: ReactNode;
  type?: "text" | "email" | "password" | "search" | "url";
}

export function TextField({
  id: providedId,
  label,
  hint,
  error,
  disabled,
  leadingIcon,
  className,
  type = "text",
  ...rest
}: TextFieldProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;

  return (
    <FieldShell
      id={id}
      label={label}
      hint={hint}
      error={error}
      disabled={disabled}
      leadingIcon={leadingIcon}
      className={className}
    >
      {(ariaProps) => (
        <input
          type={type}
          className={FIELD_INPUT_CLASS}
          {...ariaProps}
          {...rest}
        />
      )}
    </FieldShell>
  );
}

export interface NumberFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  hint?: string;
  error?: string;
}

export function NumberField({
  id: providedId,
  label,
  hint,
  error,
  disabled,
  className,
  ...rest
}: NumberFieldProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;

  return (
    <FieldShell
      id={id}
      label={label}
      hint={hint}
      error={error}
      disabled={disabled}
      className={className}
    >
      {(ariaProps) => (
        <input
          type="number"
          inputMode="numeric"
          className={FIELD_INPUT_CLASS}
          {...ariaProps}
          {...rest}
        />
      )}
    </FieldShell>
  );
}

export interface TextAreaFieldProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function TextAreaField({
  id: providedId,
  label,
  hint,
  error,
  disabled,
  className,
  ...rest
}: TextAreaFieldProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;

  return (
    <FieldShell
      id={id}
      label={label}
      hint={hint}
      error={error}
      disabled={disabled}
      className={className}
    >
      {(ariaProps) => (
        <textarea
          className={cn(FIELD_INPUT_CLASS, "min-h-[96px] resize-y leading-[1.5]")}
          {...ariaProps}
          {...rest}
        />
      )}
    </FieldShell>
  );
}

export interface DeviceOption {
  value: string;
  label: string;
}

export interface DeviceSelectFieldProps
  extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options: DeviceOption[];
}

export function DeviceSelectField({
  id: providedId,
  label,
  hint,
  error,
  disabled,
  options,
  className,
  ...rest
}: DeviceSelectFieldProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;

  return (
    <FieldShell
      id={id}
      label={label}
      hint={hint}
      error={error}
      disabled={disabled}
      className={className}
    >
      {(ariaProps) => (
        <>
          <select
            className={cn(
              FIELD_INPUT_CLASS,
              "appearance-none pr-[40px] cursor-pointer",
            )}
            {...ariaProps}
            {...rest}
          >
            {options.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                className="bg-surface text-white"
              >
                {opt.label}
              </option>
            ))}
          </select>
          <span
            className="absolute right-[14px] pointer-events-none text-beige text-[0.75rem]"
            aria-hidden="true"
          >
            ▼
          </span>
        </>
      )}
    </FieldShell>
  );
}

export interface SearchAutocompleteOption {
  id: string;
  label: string;
}

export interface SearchAutocompleteFieldProps {
  id?: string;
  label?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  options: SearchAutocompleteOption[];
  selected: SearchAutocompleteOption[];
  onChange: (next: SearchAutocompleteOption[]) => void;
  className?: string;
}

export function SearchAutocompleteField({
  id: providedId,
  label,
  placeholder,
  hint,
  error,
  disabled = false,
  options,
  selected,
  onChange,
  className = "",
}: SearchAutocompleteFieldProps) {
  const { t } = useI18n();
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const listboxId = `${id}-listbox`;

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedIds = new Set(selected.map((item) => item.id));
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = options.filter(
    (opt) =>
      !selectedIds.has(opt.id) &&
      (normalizedQuery.length === 0 ||
        opt.label.toLowerCase().includes(normalizedQuery)),
  );

  const selectOption = (opt: SearchAutocompleteOption) => {
    onChange([...selected, opt]);
    setQuery("");
    setActiveIndex(0);
    setOpen(false);
  };

  const removeOption = (optionId: string) => {
    onChange(selected.filter((item) => item.id !== optionId));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((prev) =>
        filtered.length > 0 ? (prev + 1) % filtered.length : 0,
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((prev) =>
        filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (event.key === "Enter" && open && filtered[activeIndex]) {
      event.preventDefault();
      selectOption(filtered[activeIndex]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn("relative w-full", className)}
      onBlur={(event) => {
        if (!containerRef.current?.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
    >
      <FieldShell
        id={id}
        label={label}
        hint={hint}
        error={error}
        disabled={disabled}
        leadingIcon={<SearchIcon size={18} />}
      >
        {(ariaProps) => (
          <input
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-autocomplete="list"
            className={FIELD_INPUT_CLASS}
            value={query}
            placeholder={placeholder ?? t.forms.searchPlaceholder}
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
              setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            {...ariaProps}
          />
        )}
      </FieldShell>

      {open &&
        !disabled &&
        (filtered.length === 0 ? (
          <div
            id={listboxId}
            role="status"
            className="absolute top-[calc(100%+6px)] left-0 right-0 z-[var(--z-dropdown)] p-3 font-ui text-xs text-muted text-center bg-surface border border-blob rounded-lg shadow-calm"
          >
            {t.forms.noResults}
          </div>
        ) : (
          <ul
            id={listboxId}
            role="listbox"
            className="absolute top-[calc(100%+6px)] left-0 right-0 z-[var(--z-dropdown)] max-h-[220px] overflow-y-auto m-0 p-1 list-none bg-surface border border-blob rounded-lg shadow-calm"
          >
            {filtered.map((opt, idx) => (
              <li key={opt.id} role="option" aria-selected={idx === activeIndex}>
                <button
                  type="button"
                  className={cn(
                    "flex items-center justify-between w-full min-h-[40px] max-[768px]:min-h-[44px] py-2 px-3 border-none rounded-md text-white font-ui text-sm text-left cursor-pointer transition-[background-color] duration-[140ms] ease-[ease] hover:bg-button-bg",
                    idx === activeIndex ? "bg-button-bg" : "bg-transparent",
                  )}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectOption(opt)}
                >
                  <span>{opt.label}</span>
                </button>
              </li>
            ))}
          </ul>
        ))}

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {selected.map((item) => (
            <GameChip
              key={item.id}
              label={item.label}
              variant="pink-outline"
              removable={!disabled}
              onRemove={() => removeOption(item.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
