"use client";

import { AlignLeft, AtSign, Calendar, CheckSquare, ChevronDown, ChevronUp, CircleDot, Hash, List, Lock, Phone, Trash2, Type, type LucideIcon } from "lucide-react";

import { TextInput } from "@/components/ui/editor-fields";
import { INPUT_BASE } from "@/components/ui/input-styles";
import { Toggle } from "@/components/ui/toggle";
import { cn } from "@/lib/cn";
import { CHOICE_TYPES, FIELD_TYPES, REQUIRED_PRESET_KEYS, TEXT_TYPES, type FieldType, type FormFieldConfig } from "@/lib/validations/form-builder";

const TYPE_META: Record<FieldType, { label: string; icon: LucideIcon }> = {
  SHORT_TEXT: { label: "Short text", icon: Type },
  LONG_TEXT: { label: "Long text", icon: AlignLeft },
  EMAIL: { label: "Email", icon: AtSign },
  PHONE: { label: "Phone", icon: Phone },
  NUMBER: { label: "Number", icon: Hash },
  DROPDOWN: { label: "Dropdown", icon: List },
  RADIO: { label: "Radio buttons", icon: CircleDot },
  CHECKBOX: { label: "Checkboxes", icon: CheckSquare },
  DATE: { label: "Date", icon: Calendar },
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

const ICON_BUTTON = "rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 disabled:hover:bg-transparent";

export function FieldCard({ field, isFirst, isLast, onChange, onMove, onRemove }: FieldCardProps) {
  // Name and email are always needed to identify a registration, so they stay required and fixed.
  const isLocked = (REQUIRED_PRESET_KEYS as readonly string[]).includes(field.presetKey ?? "");
  const isChoice = CHOICE_TYPES.includes(field.type);
  const isText = TEXT_TYPES.includes(field.type);
  const isNumber = field.type === "NUMBER";
  const Icon = TYPE_META[field.type].icon;
  const setValidation = (patch: Partial<FormFieldConfig["validation"]>) => onChange({ ...field, validation: { ...field.validation, ...patch } });

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start gap-3 p-4">
        <span className="mt-6 flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600" aria-hidden="true">
          <Icon className="size-4" />
        </span>
        <div className="min-w-0 flex-1 space-y-3">
          <TextInput label="Question label" value={field.label} maxLength={100} onChange={(label) => onChange({ ...field, label })} />

          <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
            <div className="space-y-1">
              <label htmlFor={`type-${field.id}`} className="block text-xs font-medium text-slate-600">
                Field type
              </label>
              <select
                id={`type-${field.id}`}
                value={field.type}
                disabled={isLocked}
                onChange={(event) => {
                  const type = event.target.value as FieldType;
                  onChange({ ...field, type, options: CHOICE_TYPES.includes(type) && field.options.length === 0 ? ["Option 1", "Option 2"] : field.options });
                }}
                className={cn(INPUT_BASE, "h-9 w-44 border-slate-300")}
              >
                {FIELD_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {TYPE_META[type].label}
                  </option>
                ))}
              </select>
            </div>
            <div className="pb-1.5">
              <Toggle checked={field.required} disabled={isLocked} onChange={(required) => onChange({ ...field, required })} label={`${field.label} is required`} description={isLocked ? "Required (always)" : "Required"} />
            </div>
            {isLocked && (
              <span className="inline-flex items-center gap-1 pb-1.5 text-xs text-slate-500">
                <Lock className="size-3" aria-hidden="true" />
                Needed to identify registrations
              </span>
            )}
          </div>

          {isChoice && (
            <div className="space-y-1">
              <label htmlFor={`options-${field.id}`} className="block text-xs font-medium text-slate-600">
                Options <span className="font-normal text-slate-400">(one per line, at least 2)</span>
              </label>
              <textarea id={`options-${field.id}`} rows={4} value={field.options.join("\n")} onChange={(event) => onChange({ ...field, options: event.target.value.split("\n") })} className={cn(INPUT_BASE, "border-slate-300 py-2")} />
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

        <div className="flex flex-col items-center gap-0.5">
          <button type="button" aria-label="Move field up" disabled={isFirst} onClick={() => onMove(-1)} className={ICON_BUTTON}>
            <ChevronUp className="size-4" />
          </button>
          <button type="button" aria-label="Move field down" disabled={isLast} onClick={() => onMove(1)} className={ICON_BUTTON}>
            <ChevronDown className="size-4" />
          </button>
          <button type="button" aria-label={`Remove ${field.label}`} disabled={isLocked} onClick={onRemove} className={cn(ICON_BUTTON, "hover:bg-red-50 hover:text-red-600")}>
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
