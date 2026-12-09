"use client";

import { TextArea, TextInput } from "@/components/ui/editor-fields";
import type { SectionEditorProps } from "./types";

export function ContactEditor({ section, onChange }: SectionEditorProps<"CONTACT">) {
  const { email, phone, note } = section.content;
  const update = (patch: Partial<typeof section.content>) => onChange({ ...section, content: { ...section.content, ...patch } });
  return (
    <div className="space-y-3">
      <TextInput label="Contact email" value={email} maxLength={254} onChange={(value) => update({ email: value })} />
      <TextInput label="Contact phone" value={phone} maxLength={30} onChange={(value) => update({ phone: value })} />
      <TextArea label="Note (optional)" value={note} rows={2} maxLength={500} onChange={(value) => update({ note: value })} />
    </div>
  );
}
