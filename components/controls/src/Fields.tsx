import { useId, type InputHTMLAttributes, type KeyboardEvent, type ReactNode, type Ref, type TextareaHTMLAttributes } from "react";
import { Check, cn, OrbFill, TextFill, usePressJelly } from "../foundation";
import { rovingKeyDown } from "./Choices";
import { useControlsCopy } from "./copy";

type FieldOwn = {
  label: ReactNode;
  /** Shows "(facultatif)" after the label. */
  optional?: boolean;
  /** Error message: red underline, aria-invalid, announced via aria-describedby. */
  error?: string;
  hint?: ReactNode;
  /** Spans both columns of a <FieldGrid>. */
  wide?: boolean;
  className?: string;
};

export type UnderlineFieldProps = FieldOwn &
  (
    | ({ multiline?: false; ref?: Ref<HTMLInputElement> } & Omit<InputHTMLAttributes<HTMLInputElement>, "className">)
    | ({ multiline: true; ref?: Ref<HTMLTextAreaElement> } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className">)
  );

/** Underline input: readout label above, 16px value (no iOS zoom), accent underline on focus. */
export function UnderlineField(props: UnderlineFieldProps) {
  const { label, optional, error, hint, wide, className, id: idProp, multiline, ...rest } = props;
  const copy = useControlsCopy();
  const autoId = useId();
  const id = idProp ?? `evc-field-${autoId}`;
  const describedBy = [error ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;
  const aria = { id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy, className: "evc-field__input" };

  return (
    <div className={cn("ev-controls evc-field", wide && "evc-field--wide", className)}>
      <label htmlFor={id} className="ev-t-readout evc-field__label">
        {label}
        {optional ? (
          <small> ({copy.optional})</small>
        ) : rest.required ? (
          <>
            <span aria-hidden="true"> *</span>
            <span className="ev-sr"> ({copy.required})</span>
          </>
        ) : null}
      </label>
      {multiline ? (
        <textarea {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)} {...aria} />
      ) : (
        <input {...(rest as InputHTMLAttributes<HTMLInputElement>)} {...aria} />
      )}
      {hint && !error && <p id={`${id}-hint`} className="evc-field__hint">{hint}</p>}
      {error && <p id={`${id}-error`} className="evc-field__error">{error}</p>}
    </div>
  );
}

/** Field layout: one column, two from a 560px-wide container (wide fields span). */
export function FieldGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("ev-controls evc-fields", className)}>
      <div className="evc-fields__grid">{children}</div>
    </div>
  );
}

export type SwitchProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  id?: string;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
};

/** Switch row (consent, preferences): the whole row toggles; on = accent track, thumb right with a check. */
export function Switch({ checked, onCheckedChange, label, description, disabled, id, className, ref }: SwitchProps) {
  const autoId = useId();
  const base = id ?? `evc-switch-${autoId}`;
  usePressJelly();
  return (
    <button
      ref={ref}
      type="button"
      role="switch"
      id={base}
      aria-checked={checked}
      aria-labelledby={`${base}-label`}
      aria-describedby={description ? `${base}-desc` : undefined}
      disabled={disabled}
      className={cn("ev-controls evc-switch", className)}
      data-ev-jelly=".evc-switch__track"
      onClick={() => onCheckedChange(!checked)}
    >
      <span className="evc-switch__text">
        <span id={`${base}-label`} className="evc-switch__label">{label}</span>
        {description && <span id={`${base}-desc`} className="evc-switch__desc">{description}</span>}
      </span>
      {/* Track and knob take their checked colours as liquid (RULES §1); the knob still slides. */}
      <span className="evc-switch__track" aria-hidden="true">
        <OrbFill on={checked} />
        <span className="evc-switch__thumb">
          <OrbFill on={checked} lit={<Check />} />
        </span>
      </span>
    </button>
  );
}

export type SegmentOption = { value: string; label: ReactNode };

export type SegmentedControlProps = {
  options: SegmentOption[];
  /** `null`: no option checked (a mixed state, e.g. two of four disclosures open); the first option keeps the tab stop. */
  value: string | null;
  onChange: (value: string) => void;
  /** Accessible name of the radiogroup. */
  label: string;
  /** Full width of its column. */
  block?: boolean;
  className?: string;
};

/** Segmented switch between states of one frame (Avant / Après): the picked option's pill fills with the accent, the previous one drains (RULES §1); arrow keys. */
export function SegmentedControl({ options, value, onChange, label, block = false, className }: SegmentedControlProps) {
  const active = value === null ? -1 : Math.max(0, options.findIndex((o) => o.value === value));
  const tabStop = Math.max(0, active);
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => rovingKeyDown(e, (i) => onChange(options[i].value), "[role=radio]");
  usePressJelly();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("ev-controls evc-seg", block && "evc-seg--block", className)}
      onKeyDown={onKeyDown}
    >
      {options.map((o, i) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={i === active}
          tabIndex={i === tabStop ? 0 : -1}
          className="ev-t-label evc-seg__option"
          data-ev-jelly=""
          onClick={() => onChange(o.value)}
        >
          {/* Rest label (hover ink rises in); the pill pours the accent and the
              checked ink over it when picked (RULES §1). */}
          <TextFill hoverWithin={i === active ? undefined : ".evc-seg__option"} hoverInk="var(--ev-fg)" withFocus={false}>
            {o.label}
          </TextFill>
          <span className="evc-seg__pill" aria-hidden="true">
            <OrbFill on={i === active} lit={o.label} />
          </span>
        </button>
      ))}
    </div>
  );
}
