"use client";

import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState, useTransition } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { TextInput } from "@/components/ui/editor-fields";
import { INPUT_BASE } from "@/components/ui/input-styles";
import { SaveBar } from "@/components/ui/save-bar";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { fromLocalInputValue, toLocalInputValue } from "@/lib/datetime";
import { useIsClient } from "@/lib/hooks/use-is-client";
import { MAX_TICKET_CATEGORIES, ticketsPayloadSchema } from "@/lib/validations/tickets";
import { saveTicketsAction } from "../actions";

interface CategoryDraft {
  id: string;
  name: string;
  /** Kept as text while typing so the field can be empty. */
  quantity: string;
  registered: number;
}

interface TicketsEditorProps {
  eventId: string;
  initialCategories: { id: string; name: string; quantity: number; registered: number }[];
  initialSettings: { maxRegistrations: number | null; registrationStart: string | null; registrationEnd: string | null };
}

function toNumberOrNull(value: string): number | null {
  if (value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export function TicketsEditor({ eventId, initialCategories, initialSettings }: TicketsEditorProps) {
  const toast = useToast();
  const isClient = useIsClient();
  const [categories, setCategories] = useState<CategoryDraft[]>(() => initialCategories.map((category) => ({ ...category, quantity: String(category.quantity) })));
  const [maxRegistrations, setMaxRegistrations] = useState(initialSettings.maxRegistrations?.toString() ?? "");
  const [registrationStart, setRegistrationStart] = useState(() => toLocalInputValue(initialSettings.registrationStart));
  const [registrationEnd, setRegistrationEnd] = useState(() => toLocalInputValue(initialSettings.registrationEnd));
  const [error, setError] = useState<string | undefined>();
  const [isSaving, startSaving] = useTransition();
  const [savedSnapshot, setSavedSnapshot] = useState<string | null>(null);

  const snapshot = JSON.stringify({ categories, maxRegistrations, registrationStart, registrationEnd });
  // The baseline is captured on the client so the timezone-converted values are included.
  useEffect(() => {
    setSavedSnapshot((current) => current ?? snapshot);
  }, [snapshot]);
  const isDirty = savedSnapshot !== null && snapshot !== savedSnapshot;

  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const totalSeats = categories.reduce((sum, category) => sum + (Number(category.quantity) || 0), 0);

  function updateCategory(id: string, patch: Partial<CategoryDraft>) {
    setCategories((current) => current.map((category) => (category.id === id ? { ...category, ...patch } : category)));
  }

  function handleSave() {
    setError(undefined);
    const payload = {
      settings: {
        maxRegistrations: toNumberOrNull(maxRegistrations),
        registrationStart: fromLocalInputValue(registrationStart),
        registrationEnd: fromLocalInputValue(registrationEnd),
      },
      categories: categories.map((category) => ({ id: category.id, name: category.name.trim(), quantity: Number(category.quantity) })),
    };
    const check = ticketsPayloadSchema.safeParse(payload);
    if (!check.success) {
      setError(check.error.issues[0]?.message ?? "Please check the ticket settings.");
      return;
    }
    startSaving(async () => {
      const result = await saveTicketsAction(eventId, payload);
      if (result.ok) {
        setSavedSnapshot(snapshot);
        toast.success("Ticket settings saved.");
      } else {
        setError(result.message);
      }
    });
  }

  const dateInput = cn(INPUT_BASE, "h-10 border-stone-300");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-stone-900">Tickets and capacity</h2>
        <p className="text-sm text-stone-500">All registrations are free. Categories decide who can register and how many seats each has.</p>
      </div>

      <Alert message={error} />

      <SectionCard
        title="Ticket categories"
        description={`${totalSeats.toLocaleString("en-IN")} seats in total across ${categories.length} ${categories.length === 1 ? "category" : "categories"}`}
        action={
          <Button type="button" variant="secondary" size="sm" disabled={categories.length >= MAX_TICKET_CATEGORIES} onClick={() => setCategories((current) => [...current, { id: crypto.randomUUID(), name: "", quantity: "50", registered: 0 }])} leftIcon={<Plus className="size-4" />}>
            Add category
          </Button>
        }
      >
        <ul className="space-y-3">
          {categories.map((category) => {
            const locked = category.registered > 0;
            return (
              <li key={category.id} className="flex flex-wrap items-end gap-3 rounded-xl border border-stone-200 bg-stone-50/50 p-3">
                <div className="min-w-48 flex-1">
                  <TextInput label="Category name" value={category.name} maxLength={60} placeholder="e.g. General, Student pass, VIP" onChange={(name) => updateCategory(category.id, { name })} />
                </div>
                <div className="w-32">
                  <TextInput label="Seats" value={category.quantity} onChange={(quantity) => updateCategory(category.id, { quantity })} />
                </div>
                <div className="pb-2 text-xs text-stone-500">
                  <span className="font-semibold text-stone-700">{category.registered}</span> registered
                </div>
                <button
                  type="button"
                  disabled={locked || categories.length === 1}
                  title={locked ? "Categories with registrations cannot be removed" : undefined}
                  aria-label={`Remove ${category.name || "category"}`}
                  onClick={() => setCategories((current) => current.filter((candidate) => candidate.id !== category.id))}
                  className="mb-0.5 rounded-md p-2 text-stone-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      </SectionCard>

      <SectionCard title="Capacity and registration window" description="Registration stops automatically when seats run out, the closing time passes, or the event day is over.">
        <div className="space-y-5">
          <div className="max-w-xs">
            <TextInput label="Maximum registrations for the whole event (optional)" value={maxRegistrations} placeholder="No limit" onChange={setMaxRegistrations} />
          </div>
          {isClient ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor="registration-start" className="block text-xs font-medium text-stone-600">
                  Registration opens (optional)
                </label>
                <input id="registration-start" type="datetime-local" value={registrationStart} onChange={(event) => setRegistrationStart(event.target.value)} className={dateInput} />
              </div>
              <div className="space-y-1">
                <label htmlFor="registration-end" className="block text-xs font-medium text-stone-600">
                  Registration closes (optional)
                </label>
                <input id="registration-end" type="datetime-local" value={registrationEnd} onChange={(event) => setRegistrationEnd(event.target.value)} className={dateInput} />
              </div>
            </div>
          ) : (
            <div className="h-16 animate-pulse rounded-lg bg-stone-100" aria-hidden="true" />
          )}
          <p className="text-xs text-stone-500">Times use your browser&apos;s timezone.</p>
        </div>
      </SectionCard>

      <SaveBar isDirty={isDirty} isSaving={isSaving} onSave={handleSave} saveLabel="Save tickets" />
    </div>
  );
}
