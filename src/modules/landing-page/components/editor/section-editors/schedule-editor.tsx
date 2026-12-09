"use client";

import { TextArea, TextInput } from "@/components/ui/editor-fields";
import { ItemListEditor } from "../item-list-editor";
import type { SectionEditorProps } from "./types";

export function ScheduleEditor({ section, onChange }: SectionEditorProps<"SCHEDULE">) {
  return (
    <ItemListEditor
      items={section.content.items}
      onChange={(items) => onChange({ ...section, content: { items } })}
      createItem={() => ({ time: "", title: "", description: "" })}
      itemLabel="Session"
      addLabel="Add session"
      renderItem={(item, update) => (
        <>
          <TextInput label="Time (e.g. 10:00 AM)" value={item.time} maxLength={40} onChange={(time) => update({ time })} />
          <TextInput label="Title" value={item.title} maxLength={120} onChange={(title) => update({ title })} />
          <TextArea label="Description (optional)" value={item.description} rows={2} maxLength={500} onChange={(description) => update({ description })} />
        </>
      )}
    />
  );
}
