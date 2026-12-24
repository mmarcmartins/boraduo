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
import { AlertCircleIcon, SearchIcon } from "./Icons";
import { GameChip } from "./Chip";
import { useI18n } from "../../i18n";
import "./FormFields.scss";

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
    <div className={["bd-field", className].filter(Boolean).join(" ")}>
      {label && (
        <label className="bd-field__label" htmlFor={id}>
          {label}
        </label>
      )}
      <div
        className={[
          "bd-field__control",
          error ? "bd-field__control--error" : "",
          disabled ? "bd-field__control--disabled" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {leadingIcon && <span className="bd-field__leading">{leadingIcon}</span>}
        {children({
          id,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": describedBy,
          disabled,
        })}
        {error && (
          <span
            className="bd-field__error-badge"
            title={t.forms.errorBadgeAria}
          >
            <AlertCircleIcon size={20} title={t.forms.errorBadgeAria} />
          </span>
        )}
      </div>
      {hint && !error && (
        <span id={hintId} className="bd-field__hint">
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} className="bd-field__error-text" role="alert">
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
          className="bd-field__input"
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
          className="bd-field__input"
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
        <textarea className="bd-field__textarea" {...ariaProps} {...rest} />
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
          <select className="bd-field__select" {...ariaProps} {...rest}>
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <span className="bd-field__select-caret" aria-hidden="true">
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
      className={["bd-autocomplete", className].filter(Boolean).join(" ")}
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
            className="bd-field__input"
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

      {open && !disabled && (
        <ul id={listboxId} role="listbox" className="bd-autocomplete__dropdown">
          {filtered.length === 0 ? (
            <li className="bd-autocomplete__empty">{t.forms.noResults}</li>
          ) : (
            filtered.map((opt, idx) => (
              <li key={opt.id} role="option" aria-selected={idx === activeIndex}>
                <button
                  type="button"
                  className={[
                    "bd-autocomplete__option",
                    idx === activeIndex ? "bd-autocomplete__option--active" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectOption(opt)}
                >
                  <span>{opt.label}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      )}

      {selected.length > 0 && (
        <div className="bd-autocomplete__chips">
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
