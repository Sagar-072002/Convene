"use client";

import { TextInput } from "@/components/ui/editor-fields";
import { CHOICE_TYPES, FIELD_TYPES, REQUIRED_PRESET_KEYS, TEXT_TYPES, type FieldType, type FormFieldConfig } from "@/lib/validations/form-builder";

const TYPE_LABELS: Record<FieldType, string> = {
  SHORT_TEXT: "Short text",
  LONG_TEXT: "Long text",
  EMAIL: "Email",
  PHONE: "Phone",
  NUMBER: "Number",
  DROPDOWN: "Dropdown",
  RADIO: "Radio buttons",
  CHECKBOX: "Checkboxes",
  DATE: "Date",
};

interface FieldCardProps {
  field: FormFieldConfig;
  isFirst: boolean;
  isLast: boolean;
  onChange: (field: FormFieldConfig) => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}

function parseOptionalNumber(value: string): number | undefined {
  if (value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function FieldCard({ field, isFirst, isLast, onChange, onMove, onRemove }: FieldCardProps) {
  // Name and email are always needed to identify a registration, so they stay required and fixed.
  const isLocked = (REQUIRED_PRESET_KEYS as readonly string[]).includes(field.presetKey ?? "");
  const isChoice = CHOICE_TYPES.includes(field.type);
  const isText = TEXT_TYPES.includes(field.type);
  const isNumber = field.type === "NUMBER";
  const setValidation = (patch: Partial<FormFieldConfig["validation"]>) => onChange({ ...field, validation: { ...field.validation, ...patch } });

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-start gap-2">
        <div className="flex-1">
          <TextInput label="Label" value={field.label} maxLength={100} onChange={(label) => onChange({ ...field, label })} />
        </div>
        <div className="flex items-center gap-1 pt-5">
          <button type="button" aria-label="Move field up" disabled={isFirst} onClick={() => onMove(-1)} className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30">
            ↑
          </button>
          <button type="button" aria-label="Move field down" disabled={isLast} onClick={() => onMove(1)} className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30">
            ↓
          </button>
          <button type="button" aria-label={`Remove ${field.label}`} disabled={isLocked} onClick={onRemove} className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-30">
            Remove
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="space-y-1">
          <label htmlFor={`type-${field.id}`} className="block text-xs font-medium text-slate-600">
            Field type
          </label>
          <select
            id={`type-${field.id}`}
            value={field.type}
            disabled={isLocked}
            onChange={(event) => onChange({ ...field, type: event.target.value as FieldType, options: CHOICE_TYPES.includes(event.target.value as FieldType) && field.options.length === 0 ? ["Option 1", "Option 2"] : field.options })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100"
          >
            {FIELD_TYPES.map((type) => (
              <option key={type} value={type}>
                {TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 pt-5 text-sm text-slate-700">
          <input type="checkbox" checked={field.required} disabled={isLocked} onChange={(event) => onChange({ ...field, required: event.target.checked })} />
          Required{isLocked && " (always)"}
        </label>
      </div>

      {isChoice && (
        <div className="space-y-1">
          <label htmlFor={`options-${field.id}`} className="block text-xs font-medium text-slate-600">
            Options (one per line, at least 2)
          </label>
          <textarea
            id={`options-${field.id}`}
            rows={4}
            value={field.options.join("\n")}
            onChange={(event) => onChange({ ...field, options: event.target.value.split("\n") })}
            className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      )}

      {(isText || isNumber) && (
        <div className="grid grid-cols-2 gap-3">
          {isText && (
            <>
              <TextInput label="Min length (optional)" value={field.validation.minLength?.toString() ?? ""} onChange={(value) => setValidation({ minLength: parseOptionalNumber(value) })} />
              <TextInput label="Max length (optional)" value={field.validation.maxLength?.toString() ?? ""} onChange={(value) => setValidation({ maxLength: parseOptionalNumber(value) })} />
            </>
          )}
          {isNumber && (
            <>
              <TextInput label="Min value (optional)" value={field.validation.min?.toString() ?? ""} onChange={(value) => setValidation({ min: parseOptionalNumber(value) })} />
              <TextInput label="Max value (optional)" value={field.validation.max?.toString() ?? ""} onChange={(value) => setValidation({ max: parseOptionalNumber(value) })} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
