"use client";

import { TextArea, TextInput } from "@/components/ui/editor-fields";
import type { SectionEditorProps } from "./types";

export function VenueEditor({ section, onChange }: SectionEditorProps<"VENUE">) {
  const { details, mapUrl } = section.content;
  return (
    <div className="space-y-3">
      <TextArea label="Venue details, address and directions" value={details} rows={4} maxLength={2000} onChange={(value) => onChange({ ...section, content: { ...section.content, details: value } })} />
      <TextInput label="Map link (https://...)" value={mapUrl} maxLength={500} onChange={(value) => onChange({ ...section, content: { ...section.content, mapUrl: value } })} />
    </div>
  );
}
