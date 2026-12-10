"use client";

import { Plus } from "lucide-react";
import { useEffect, useState, useTransition } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { SaveBar } from "@/components/ui/save-bar";
import { useToast } from "@/components/ui/toast";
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
  const toast = useToast();
  const [fields, setFields] = useState(initialFields);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(initialFields));
  const [error, setError] = useState<string | undefined>();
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

  function handleSave() {
    setError(undefined);
    const cleaned = cleanFields(fields);
    const check = formBuilderSchema.safeParse(cleaned);
    if (!check.success) {
      setError(check.error.issues[0]?.message ?? "Please check the form.");
      return;
    }
    startSaving(async () => {
      const result = await saveRegistrationFormAction(eventId, cleaned);
      if (result.ok) {
        setFields(cleaned);
        setSavedSnapshot(JSON.stringify(cleaned));
        toast.success("Registration form saved.");
      } else {
        setError(result.message);
      }
    });
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Registration form</h2>
        <p className="text-sm text-slate-500">Choose what to ask participants. Name and email are always collected.</p>
      </div>

      <Alert message={error} />

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_400px]">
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

          <div className="rounded-xl border border-dashed border-slate-300 p-4">
            <p className="mb-3 text-xs font-medium text-slate-500">Add a question</p>
            <div className="flex flex-wrap gap-2">
              {availablePresets.map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => setFields([...fields, createFieldFromPreset(preset)])}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-indigo-50 hover:text-indigo-700 hover:ring-indigo-200"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  {preset.label}
                </button>
              ))}
              <Button type="button" variant="secondary" size="sm" onClick={() => setFields([...fields, createCustomField()])} leftIcon={<Plus className="size-3.5" />}>
                Custom question
              </Button>
            </div>
          </div>
        </div>

        <aside className="xl:sticky xl:top-24">
          <Card>
            <CardHeader title="Live preview" description="This is what participants will fill in" />
            <div className="p-5">
              <DynamicFormFields fields={cleanFields(fields)} disabled idPrefix="preview" />
            </div>
          </Card>
        </aside>
      </div>

      <SaveBar isDirty={isDirty} isSaving={isSaving} onSave={handleSave} saveLabel="Save form" />
    </div>
  );
}
