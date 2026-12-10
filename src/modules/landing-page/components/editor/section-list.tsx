"use client";

import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { TextInput } from "@/components/ui/editor-fields";
import { cn } from "@/lib/cn";
import { SECTION_TYPES, type LandingSection } from "@/lib/validations/landing-page";
import { SECTION_LABELS, createSection } from "../../defaults";
import { SECTION_ICONS } from "./section-icons";
import { SectionEditorView } from "./section-editor-view";

interface SectionListProps {
  sections: LandingSection[];
  eventId: string;
  onChange: (sections: LandingSection[]) => void;
}

const ICON_BUTTON = "rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 disabled:hover:bg-transparent";

export function SectionList({ sections, eventId, onChange }: SectionListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const availableTypes = SECTION_TYPES.filter((type) => !sections.some((section) => section.type === type));

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  function addSection(type: (typeof SECTION_TYPES)[number]) {
    const section = createSection(type);
    onChange([...sections, section]);
    setExpandedId(section.id);
  }

  return (
    <div className="space-y-3">
      {sections.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">No sections yet. Add one below.</p>}

      {sections.map((section, index) => {
        const isExpanded = expandedId === section.id;
        const Icon = SECTION_ICONS[section.type];
        return (
          <div key={section.id} className={cn("overflow-hidden rounded-xl border bg-white transition-shadow", isExpanded ? "border-indigo-200 shadow-md" : "border-slate-200 hover:shadow-sm")}>
            <div className="flex items-center gap-1 pr-2">
              <button type="button" onClick={() => setExpandedId(isExpanded ? null : section.id)} aria-expanded={isExpanded} className="flex min-w-0 flex-1 items-center gap-3 px-3 py-3 text-left">
                <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", isExpanded ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600")} aria-hidden="true">
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-slate-900">{section.title || SECTION_LABELS[section.type]}</span>
                  {section.title && section.title !== SECTION_LABELS[section.type] && <span className="block text-xs text-slate-500">{SECTION_LABELS[section.type]}</span>}
                </span>
              </button>
              <button type="button" aria-label="Move section up" disabled={index === 0} onClick={() => move(index, -1)} className={ICON_BUTTON}>
                <ChevronUp className="size-4" />
              </button>
              <button type="button" aria-label="Move section down" disabled={index === sections.length - 1} onClick={() => move(index, 1)} className={ICON_BUTTON}>
                <ChevronDown className="size-4" />
              </button>
              <button
                type="button"
                aria-label={`Remove ${SECTION_LABELS[section.type]}`}
                onClick={() => onChange(sections.filter((current) => current.id !== section.id))}
                className={cn(ICON_BUTTON, "hover:bg-red-50 hover:text-red-600")}
              >
                <Trash2 className="size-4" />
              </button>
            </div>
            {isExpanded && (
              <div className="space-y-4 border-t border-slate-100 bg-slate-50/50 p-4">
                <TextInput label="Section heading" value={section.title} maxLength={80} onChange={(title) => onChange(sections.map((current) => (current.id === section.id ? { ...current, title } : current)))} />
                <SectionEditorView section={section} eventId={eventId} onChange={(next) => onChange(sections.map((current) => (current.id === section.id ? next : current)))} />
              </div>
            )}
          </div>
        );
      })}

      {availableTypes.length > 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 p-3">
          <p className="mb-2 px-1 text-xs font-medium text-slate-500">Add a section</p>
          <div className="flex flex-wrap gap-2">
            {availableTypes.map((type) => {
              const Icon = SECTION_ICONS[type];
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => addSection(type)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-indigo-50 hover:text-indigo-700 hover:ring-indigo-200"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  <Icon className="size-3.5" aria-hidden="true" />
                  {SECTION_LABELS[type]}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
