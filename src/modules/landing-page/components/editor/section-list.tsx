"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { SECTION_TYPES, type LandingSection, type SectionType } from "@/lib/validations/landing-page";
import { SECTION_LABELS, createSection } from "../../defaults";
import { TextInput } from "@/components/ui/editor-fields";
import { SectionEditorView } from "./section-editor-view";

interface SectionListProps {
  sections: LandingSection[];
  eventId: string;
  onChange: (sections: LandingSection[]) => void;
}

export function SectionList({ sections, eventId, onChange }: SectionListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const availableTypes = SECTION_TYPES.filter((type) => !sections.some((section) => section.type === type));
  const [typeToAdd, setTypeToAdd] = useState<SectionType | "">("");

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  function addSelectedSection() {
    const type = typeToAdd || availableTypes[0];
    if (!type) return;
    const section = createSection(type);
    onChange([...sections, section]);
    setExpandedId(section.id);
    setTypeToAdd("");
  }

  return (
    <div className="space-y-3">
      {sections.length === 0 && <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500">No sections yet. Add one below.</p>}

      {sections.map((section, index) => {
        const isExpanded = expandedId === section.id;
        return (
          <div key={section.id} className="rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center gap-2 p-3">
              <button
                type="button"
                onClick={() => setExpandedId(isExpanded ? null : section.id)}
                aria-expanded={isExpanded}
                className="min-w-0 flex-1 truncate text-left text-sm font-semibold text-slate-900"
              >
                {isExpanded ? "▾" : "▸"} {section.title || SECTION_LABELS[section.type]}
              </button>
              <button type="button" aria-label="Move section up" disabled={index === 0} onClick={() => move(index, -1)} className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30">
                ↑
              </button>
              <button type="button" aria-label="Move section down" disabled={index === sections.length - 1} onClick={() => move(index, 1)} className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30">
                ↓
              </button>
              <button
                type="button"
                aria-label={`Remove ${SECTION_LABELS[section.type]}`}
                onClick={() => onChange(sections.filter((current) => current.id !== section.id))}
                className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
              >
                Remove
              </button>
            </div>
            {isExpanded && (
              <div className="space-y-3 border-t border-slate-100 p-3">
                <TextInput label="Section heading" value={section.title} maxLength={80} onChange={(title) => onChange(sections.map((current) => (current.id === section.id ? { ...current, title } : current)))} />
                <SectionEditorView section={section} eventId={eventId} onChange={(next) => onChange(sections.map((current) => (current.id === section.id ? next : current)))} />
              </div>
            )}
          </div>
        );
      })}

      {availableTypes.length > 0 && (
        <div className="flex gap-2">
          <select
            aria-label="Section to add"
            value={typeToAdd || availableTypes[0]}
            onChange={(event) => setTypeToAdd(event.target.value as SectionType)}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            {availableTypes.map((type) => (
              <option key={type} value={type}>
                {SECTION_LABELS[type]}
              </option>
            ))}
          </select>
          <Button type="button" variant="secondary" onClick={addSelectedSection}>
            + Add section
          </Button>
        </div>
      )}
    </div>
  );
}
