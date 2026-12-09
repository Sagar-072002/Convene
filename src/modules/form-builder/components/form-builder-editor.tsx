"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { formBuilderSchema, type FormFieldConfig } from "@/lib/validations/form-builder";
import { saveRegistrationFormAction } from "../actions";
import { FIELD_PRESETS, createCustomField, createFieldFromPreset } from "../presets";
import { DynamicFormFields } from "./dynamic-form-fields";
import { FieldCard } from "./field-card";

interface FormBuilderEditorProps {
  eventId: string;
  initialFields: FormFieldConfig[];
}

/** Trims labels and drops blank option lines before validating or saving. */
function cleanFields(fields: FormFieldConfig[]): FormFieldConfig[] {
  return fields.map((field) => ({
    ...field,
    label: field.label.trim(),
    options: field.options.map((option) => option.trim()).filter(Boolean),
  }));
}

export function FormBuilderEditor({ eventId, initialFields }: FormBuilderEditorProps) {
  const [fields, setFields] = useState(initialFields);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(initialFields));
  const [presetToAdd, setPresetToAdd] = useState("");
  const [message, setMessage] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const [isSaving, startSaving] = useTransition();

  const isDirty = JSON.stringify(fields) !== savedSnapshot;
  const availablePresets = FIELD_PRESETS.filter((preset) => !fields.some((field) => field.presetKey === preset.key));

  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= fields.length) return;
    const next = [...fields];
    [next[index], next[target]] = [next[target], next[index]];
    setFields(next);
  }

  function addPreset() {
    const preset = FIELD_PRESETS.find((candidate) => candidate.key === (presetToAdd || availablePresets[0]?.key));
    if (!preset) return;
    setFields([...fields, createFieldFromPreset(preset)]);
    setPresetToAdd("");
  }

  function handleSave() {
    setMessage(null);
    const cleaned = cleanFields(fields);
    const check = formBuilderSchema.safeParse(cleaned);
    if (!check.success) {
      setMessage({ kind: "error", text: check.error.issues[0]?.message ?? "Please check the form." });
      return;
    }
    startSaving(async () => {
      const result = await saveRegistrationFormAction(eventId, cleaned);
      if (result.ok) {
        setFields(cleaned);
        setSavedSnapshot(JSON.stringify(cleaned));
        setMessage({ kind: "success", text: "Form saved." });
      } else {
        setMessage({ kind: "error", text: result.message });
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/dashboard/events/${eventId}`} className="text-sm font-medium text-indigo-600 hover:underline">
          ← Back to event
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">{isDirty ? "Unsaved changes" : "All changes saved"}</span>
          <Button type="button" onClick={handleSave} isLoading={isSaving} disabled={!isDirty}>
            Save form
          </Button>
        </div>
      </div>

      {message?.kind === "error" && <Alert message={message.text} />}
      {message?.kind === "success" && <p role="status" className="text-sm text-green-700">{message.text}</p>}

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-3">
          {fields.map((field, index) => (
            <FieldCard
              key={field.id}
              field={field}
              isFirst={index === 0}
              isLast={index === fields.length - 1}
              onChange={(next) => setFields(fields.map((current) => (current.id === field.id ? next : current)))}
              onMove={(direction) => move(index, direction)}
              onRemove={() => setFields(fields.filter((current) => current.id !== field.id))}
            />
          ))}

          <div className="flex flex-wrap gap-2">
            {availablePresets.length > 0 && (
              <>
                <select aria-label="Common field to add" value={presetToAdd || availablePresets[0].key} onChange={(event) => setPresetToAdd(event.target.value)} className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                  {availablePresets.map((preset) => (
                    <option key={preset.key} value={preset.key}>
                      {preset.label}
                    </option>
                  ))}
                </select>
                <Button type="button" variant="secondary" onClick={addPreset}>
                  + Add common field
                </Button>
              </>
            )}
            <Button type="button" variant="secondary" onClick={() => setFields([...fields, createCustomField()])}>
              + Custom field
            </Button>
          </div>
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h2 className="mb-1 text-base font-semibold text-slate-900">Live preview</h2>
            <p className="mb-4 text-xs text-slate-500">This is what participants will fill in.</p>
            <DynamicFormFields fields={cleanFields(fields)} disabled idPrefix="preview" />
          </div>
        </aside>
      </div>
    </div>
  );
}
