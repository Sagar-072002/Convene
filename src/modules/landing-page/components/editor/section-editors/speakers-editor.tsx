"use client";

import { TextArea, TextInput } from "@/components/ui/editor-fields";
import { ImageUploadButton } from "../image-upload-button";
import { ItemListEditor } from "../item-list-editor";
import type { SectionEditorProps } from "./types";

export function SpeakersEditor({ section, eventId, onChange }: SectionEditorProps<"SPEAKERS">) {
  return (
    <ItemListEditor
      items={section.content.items}
      onChange={(items) => onChange({ ...section, content: { items } })}
      createItem={() => ({ name: "", role: "", bio: "", imageUrl: "" })}
      itemLabel="Speaker"
      addLabel="Add speaker"
      renderItem={(item, update) => (
        <>
          <TextInput label="Name" value={item.name} maxLength={100} onChange={(name) => update({ name })} />
          <TextInput label="Role / company" value={item.role} maxLength={100} onChange={(role) => update({ role })} />
          <TextArea label="Short bio" value={item.bio} rows={2} maxLength={500} onChange={(bio) => update({ bio })} />
          <ImageUploadButton eventId={eventId} label="Photo" value={item.imageUrl} onChange={(imageUrl) => update({ imageUrl })} />
        </>
      )}
    />
  );
}
