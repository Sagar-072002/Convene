"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/editor-fields";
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

const DATETIME_INPUT_CLASSES = "block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500";

function toNumberOrNull(value: string): number | null {
  if (value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export function TicketsEditor({ eventId, initialCategories, initialSettings }: TicketsEditorProps) {
  const isClient = useIsClient();
  const [categories, setCategories] = useState<CategoryDraft[]>(() => initialCategories.map((category) => ({ ...category, quantity: String(category.quantity) })));
  const [maxRegistrations, setMaxRegistrations] = useState(initialSettings.maxRegistrations?.toString() ?? "");
  const [registrationStart, setRegistrationStart] = useState(() => toLocalInputValue(initialSettings.registrationStart));
  const [registrationEnd, setRegistrationEnd] = useState(() => toLocalInputValue(initialSettings.registrationEnd));
  const [message, setMessage] = useState<{ kind: "error" | "success"; text: string } | null>(null);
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
    setMessage(null);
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
      setMessage({ kind: "error", text: check.error.issues[0]?.message ?? "Please check the ticket settings." });
      return;
    }
    startSaving(async () => {
      const result = await saveTicketsAction(eventId, payload);
      if (result.ok) {
        setSavedSnapshot(snapshot);
        setMessage({ kind: "success", text: "Ticket settings saved." });
      } else {
        setMessage({ kind: "error", text: result.message });
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/dashboard/events/${eventId}`} className="text-sm font-medium text-indigo-600 hover:underline">
          ← Back to event
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">{isDirty ? "Unsaved changes" : "All changes saved"}</span>
          <Button type="button" onClick={handleSave} isLoading={isSaving} disabled={!isDirty}>
            Save
          </Button>
        </div>
      </div>

      {message?.kind === "error" && <Alert message={message.text} />}
      {message?.kind === "success" && <p role="status" className="text-sm text-green-700">{message.text}</p>}

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">Ticket categories</h2>
        {categories.map((category) => (
          <div key={category.id} className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className="min-w-48 flex-1">
              <TextInput label="Category name" value={category.name} maxLength={60} onChange={(name) => updateCategory(category.id, { name })} />
            </div>
            <div className="w-32">
              <TextInput label="Quantity" value={category.quantity} onChange={(quantity) => updateCategory(category.id, { quantity })} />
            </div>
            <div className="pb-2 text-xs text-slate-500">{category.registered} registered</div>
            <button
              type="button"
              disabled={category.registered > 0 || categories.length === 1}
              title={category.registered > 0 ? "Categories with registrations cannot be removed" : undefined}
              onClick={() => setCategories((current) => current.filter((candidate) => candidate.id !== category.id))}
              className="pb-2 text-xs font-medium text-red-600 hover:underline disabled:cursor-not-allowed disabled:opacity-30"
            >
              Remove
            </button>
          </div>
        ))}
        <Button
          type="button"
          variant="secondary"
          disabled={categories.length >= MAX_TICKET_CATEGORIES}
          onClick={() => setCategories((current) => [...current, { id: crypto.randomUUID(), name: "", quantity: "50", registered: 0 }])}
        >
          + Add category
        </Button>
        <p className="text-xs text-slate-500">Total seats across categories: {totalSeats.toLocaleString("en-IN")}</p>
      </section>

      <section className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-base font-semibold text-slate-900">Capacity and registration window</h2>
        <div className="max-w-xs">
          <TextInput label="Maximum registrations for the whole event (optional)" value={maxRegistrations} onChange={setMaxRegistrations} />
        </div>
        {isClient ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="registration-start" className="block text-xs font-medium text-slate-600">
                Registration opens (optional)
              </label>
              <input id="registration-start" type="datetime-local" value={registrationStart} onChange={(event) => setRegistrationStart(event.target.value)} className={DATETIME_INPUT_CLASSES} />
            </div>
            <div className="space-y-1">
              <label htmlFor="registration-end" className="block text-xs font-medium text-slate-600">
                Registration closes (optional)
              </label>
              <input id="registration-end" type="datetime-local" value={registrationEnd} onChange={(event) => setRegistrationEnd(event.target.value)} className={DATETIME_INPUT_CLASSES} />
            </div>
          </div>
        ) : (
          <div className="h-16 animate-pulse rounded-lg bg-slate-100" aria-hidden="true" />
        )}
        <p className="text-xs text-slate-500">
          Registration stops automatically when seats run out, when the closing time passes, or after the event day. Times use your browser&apos;s timezone.
        </p>
      </section>
    </div>
  );
}
