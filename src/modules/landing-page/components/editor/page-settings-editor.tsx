"use client";

import { APPEARANCE_OPTIONS, FONT_OPTIONS, type LandingPageConfig } from "@/lib/validations/landing-page";
import { FONT_LABELS } from "../../defaults";
import { TextInput } from "@/components/ui/editor-fields";
import { ImageUploadButton } from "./image-upload-button";

interface PageSettingsEditorProps {
  config: LandingPageConfig;
  eventId: string;
  onChange: (config: LandingPageConfig) => void;
}

export function PageSettingsEditor({ config, eventId, onChange }: PageSettingsEditorProps) {
  const { hero, theme } = config;

  return (
    <div className="space-y-6">
      <fieldset className="space-y-3">
        <legend className="mb-1 text-sm font-semibold text-slate-900">Header</legend>
        <TextInput label="Page heading" value={hero.heading} maxLength={120} onChange={(heading) => onChange({ ...config, hero: { ...hero, heading } })} />
        <TextInput label="Subheading" value={hero.subheading} maxLength={250} onChange={(subheading) => onChange({ ...config, hero: { ...hero, subheading } })} />
        <ImageUploadButton eventId={eventId} label="Custom banner image" value={hero.imageUrl} onChange={(imageUrl) => onChange({ ...config, hero: { ...hero, imageUrl } })} />
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="mb-1 text-sm font-semibold text-slate-900">Appearance</legend>
        <div className="space-y-1">
          <label htmlFor="primary-color" className="block text-xs font-medium text-slate-600">
            Brand color
          </label>
          <input
            id="primary-color"
            type="color"
            value={theme.primaryColor}
            onChange={(event) => onChange({ ...config, theme: { ...theme, primaryColor: event.target.value } })}
            className="h-10 w-20 cursor-pointer rounded border border-slate-300"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="page-font" className="block text-xs font-medium text-slate-600">
            Font
          </label>
          <select
            id="page-font"
            value={theme.font}
            onChange={(event) => onChange({ ...config, theme: { ...theme, font: event.target.value as (typeof FONT_OPTIONS)[number] } })}
            className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            {FONT_OPTIONS.map((font) => (
              <option key={font} value={font}>
                {FONT_LABELS[font]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <span className="block text-xs font-medium text-slate-600">Theme</span>
          <div className="flex gap-4">
            {APPEARANCE_OPTIONS.map((appearance) => (
              <label key={appearance} className="flex items-center gap-2 text-sm capitalize text-slate-700">
                <input
                  type="radio"
                  name="appearance"
                  checked={theme.appearance === appearance}
                  onChange={() => onChange({ ...config, theme: { ...theme, appearance } })}
                />
                {appearance}
              </label>
            ))}
          </div>
        </div>
      </fieldset>
    </div>
  );
}
