"use client";

import { TextArea, TextInput } from "@/components/ui/editor-fields";
import { ItemListEditor } from "../item-list-editor";
import type { SectionEditorProps } from "./types";

export function FaqsEditor({ section, onChange }: SectionEditorProps<"FAQS">) {
  return (
    <ItemListEditor
      items={section.content.items}
      onChange={(items) => onChange({ ...section, content: { items } })}
      createItem={() => ({ question: "", answer: "" })}
      itemLabel="Question"
      addLabel="Add question"
      renderItem={(item, update) => (
        <>
          <TextInput label="Question" value={item.question} maxLength={200} onChange={(question) => update({ question })} />
          <TextArea label="Answer" value={item.answer} rows={3} maxLength={1000} onChange={(answer) => update({ answer })} />
        </>
      )}
    />
  );
}
