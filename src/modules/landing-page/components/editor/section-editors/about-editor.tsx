"use client";

import { TextArea, TextInput } from "@/components/ui/editor-fields";
import { ItemListEditor } from "../item-list-editor";
import type { SectionEditorProps } from "./types";

export function AboutEditor({ section, onChange }: SectionEditorProps<"ABOUT">) {
  const { body, highlights } = section.content;
  return (
    <div className="space-y-3">
      <TextArea label="Description" value={body} maxLength={5000} rows={6} onChange={(value) => onChange({ ...section, content: { ...section.content, body: value } })} />
      <p className="text-xs font-medium text-slate-600">Highlights</p>
      <ItemListEditor
        items={highlights.map((text) => ({ text }))}
        onChange={(items) => onChange({ ...section, content: { ...section.content, highlights: items.map((item) => item.text) } })}
        createItem={() => ({ text: "" })}
        itemLabel="Highlight"
        addLabel="Add highlight"
        maxItems={12}
        renderItem={(item, update) => <TextInput label="Text" value={item.text} maxLength={200} onChange={(text) => update({ text })} />}
      />
    </div>
  );
}
