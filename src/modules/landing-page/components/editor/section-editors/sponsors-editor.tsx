"use client";

import { TextInput } from "@/components/ui/editor-fields";
import { ImageUploadButton } from "../image-upload-button";
import { ItemListEditor } from "../item-list-editor";
import type { SectionEditorProps } from "./types";

export function SponsorsEditor({ section, eventId, onChange }: SectionEditorProps<"SPONSORS">) {
  return (
    <ItemListEditor
      items={section.content.items}
      onChange={(items) => onChange({ ...section, content: { items } })}
      createItem={() => ({ name: "", websiteUrl: "", logoUrl: "" })}
      itemLabel="Sponsor"
      addLabel="Add sponsor"
      renderItem={(item, update) => (
        <>
          <TextInput label="Name" value={item.name} maxLength={100} onChange={(name) => update({ name })} />
          <TextInput label="Website (https://...)" value={item.websiteUrl} maxLength={500} onChange={(websiteUrl) => update({ websiteUrl })} />
          <ImageUploadButton eventId={eventId} label="Logo" value={item.logoUrl} onChange={(logoUrl) => update({ logoUrl })} />
        </>
      )}
    />
  );
}
