"use client";

import { Moon, Sun } from "lucide-react";

import { TextInput } from "@/components/ui/editor-fields";
import { cn } from "@/lib/cn";
import { FONT_OPTIONS, type LandingPageConfig } from "@/lib/validations/landing-page";
import { FONT_LABELS } from "../../defaults";
import { ImageUploadButton } from "./image-upload-button";

interface PageSettingsEditorProps {
  config: LandingPageConfig;
  eventId: string;
  onChange: (config: LandingPageConfig) => void;
}

const COLOR_PRESETS = ["#4f46e5", "#7c3aed", "#db2777", "#dc2626", "#ea580c", "#059669", "#0891b2", "#0f172a"];
const FONT_SAMPLES: Record<(typeof FONT_OPTIONS)[number], string> = {
  sans: "ui-sans-serif, system-ui, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, Menlo, Consolas, monospace",
};

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <legend className="px-1 text-sm font-semibold text-slate-900">{title}</legend>
      {children}
    </fieldset>
  );
}

export function PageSettingsEditor({ config, eventId, onChange }: PageSettingsEditorProps) {
  const { hero, theme } = config;

  return (
    <div className="space-y-4">
      <Group title="Header">
        <TextInput label="Page heading" value={hero.heading} maxLength={120} onChange={(heading) => onChange({ ...config, hero: { ...hero, heading } })} />
        <TextInput label="Subheading" value={hero.subheading} maxLength={250} onChange={(subheading) => onChange({ ...config, hero: { ...hero, subheading } })} />
        <ImageUploadButton eventId={eventId} label="Custom banner image" value={hero.imageUrl} onChange={(imageUrl) => onChange({ ...config, hero: { ...hero, imageUrl } })} />
      </Group>

      <Group title="Brand color">
        <div className="flex flex-wrap items-center gap-2">
          {COLOR_PRESETS.map((color) => (
            <button
              key={color}
              type="button"
              aria-label={`Use color ${color}`}
              aria-pressed={theme.primaryColor.toLowerCase() === color}
              onClick={() => onChange({ ...config, theme: { ...theme, primaryColor: color } })}
              className={cn("size-8 rounded-full ring-offset-2 transition", theme.primaryColor.toLowerCase() === color ? "ring-2 ring-slate-900" : "hover:scale-110")}
              style={{ backgroundColor: color }}
            />
          ))}
          <label className="relative ml-1 flex items-center gap-2 text-xs text-slate-500">
            <input type="color" value={theme.primaryColor} onChange={(event) => onChange({ ...config, theme: { ...theme, primaryColor: event.target.value } })} className="size-8 cursor-pointer rounded-full border border-slate-300 bg-white p-0.5" aria-label="Custom brand color" />
            Custom
          </label>
        </div>
      </Group>

      <Group title="Font">
        <div className="grid gap-2">
          {FONT_OPTIONS.map((font) => (
            <label key={font} className={cn("flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2.5 transition-colors focus-within:ring-2 focus-within:ring-indigo-500/40", theme.font === font ? "border-indigo-500 bg-indigo-50/60" : "border-slate-200 hover:border-slate-300")}>
              <input type="radio" name="page-font" checked={theme.font === font} onChange={() => onChange({ ...config, theme: { ...theme, font } })} className="sr-only" />
              <span className="text-sm text-slate-800" style={{ fontFamily: FONT_SAMPLES[font] }}>
                {FONT_LABELS[font]}
              </span>
              <span className="text-lg text-slate-500" style={{ fontFamily: FONT_SAMPLES[font] }} aria-hidden="true">
                Aa
              </span>
            </label>
          ))}
        </div>
      </Group>

      <Group title="Page theme">
        <div className="grid grid-cols-2 gap-2">
          {([["light", Sun, "Light"], ["dark", Moon, "Dark"]] as const).map(([value, Icon, label]) => (
            <label key={value} className={cn("flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors focus-within:ring-2 focus-within:ring-indigo-500/40", theme.appearance === value ? "border-indigo-500 bg-indigo-50/60 text-indigo-700" : "border-slate-200 text-slate-600 hover:border-slate-300")}>
              <input type="radio" name="appearance" checked={theme.appearance === value} onChange={() => onChange({ ...config, theme: { ...theme, appearance: value } })} className="sr-only" />
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </label>
          ))}
        </div>
      </Group>
    </div>
  );
}
