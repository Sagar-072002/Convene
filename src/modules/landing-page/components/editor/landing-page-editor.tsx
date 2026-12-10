"use client";

import { ExternalLink, Monitor, Palette, Smartphone, LayoutList } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";

import { Alert } from "@/components/ui/alert";
import { buttonClasses } from "@/components/ui/button";
import { SaveBar } from "@/components/ui/save-bar";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import type { LandingPageConfig } from "@/lib/validations/landing-page";
import { saveLandingPageAction } from "../../actions";
import { LandingPageRenderer, type LandingEventInfo } from "../renderer/landing-page-renderer";
import { PageSettingsEditor } from "./page-settings-editor";
import { SectionList } from "./section-list";

type EditorTab = "sections" | "settings";
type MobileView = "edit" | "preview";
type Device = "desktop" | "mobile";

interface LandingPageEditorProps {
  eventId: string;
  event: LandingEventInfo;
  initialConfig: LandingPageConfig;
}

const TABS = [
  { value: "sections" as const, label: "Sections", icon: LayoutList },
  { value: "settings" as const, label: "Header & style", icon: Palette },
];

export function LandingPageEditor({ eventId, event, initialConfig }: LandingPageEditorProps) {
  const toast = useToast();
  const [config, setConfig] = useState(initialConfig);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(initialConfig));
  const [tab, setTab] = useState<EditorTab>("sections");
  const [mobileView, setMobileView] = useState<MobileView>("edit");
  const [device, setDevice] = useState<Device>("desktop");
  const [error, setError] = useState<string | undefined>();
  const [isSaving, startSaving] = useTransition();

  const isDirty = JSON.stringify(config) !== savedSnapshot;

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  function handleSave() {
    setError(undefined);
    startSaving(async () => {
      const result = await saveLandingPageAction(eventId, config);
      if (result.ok) {
        setSavedSnapshot(JSON.stringify(config));
        toast.success("Landing page saved.");
      } else {
        setError(result.message);
      }
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">Landing page</h2>
          <p className="text-sm text-stone-500">Build the page visitors see. Changes show in the preview as you type.</p>
        </div>
        <Link href={`/dashboard/events/${eventId}/preview`} target="_blank" className={buttonClasses({ variant: "secondary" })}>
          <ExternalLink className="size-4" aria-hidden="true" />
          Full-page preview
        </Link>
      </div>

      <Alert message={error} />

      <div className="flex gap-1 rounded-xl bg-stone-200/60 p-1 lg:hidden" role="tablist" aria-label="Editor view">
        {(["edit", "preview"] as const).map((view) => (
          <button key={view} type="button" role="tab" aria-selected={mobileView === view} onClick={() => setMobileView(view)} className={cn("flex-1 rounded-lg px-3 py-1.5 text-sm font-medium capitalize transition-colors", mobileView === view ? "bg-white text-stone-900 shadow-sm" : "text-stone-600")}>
            {view}
          </button>
        ))}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[400px_1fr]">
        <div className={cn("space-y-4", mobileView === "edit" ? "block" : "hidden", "lg:block")}>
          <div className="flex gap-1 rounded-xl bg-stone-200/60 p-1" role="tablist" aria-label="Editor section">
            {TABS.map(({ value, label, icon: Icon }) => (
              <button key={value} type="button" role="tab" aria-selected={tab === value} onClick={() => setTab(value)} className={cn("flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors", tab === value ? "bg-white text-stone-900 shadow-sm" : "text-stone-600 hover:text-stone-900")}>
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
          {tab === "sections" ? <SectionList sections={config.sections} eventId={eventId} onChange={(sections) => setConfig({ ...config, sections })} /> : <PageSettingsEditor config={config} eventId={eventId} onChange={setConfig} />}
        </div>

        <div className={cn(mobileView === "preview" ? "block" : "hidden", "lg:sticky lg:top-24 lg:block")}>
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 shadow-sm">
            <div className="flex items-center justify-between border-b border-stone-200 bg-white px-4 py-2.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-red-400" />
                <span className="size-2.5 rounded-full bg-amber-400" />
                <span className="size-2.5 rounded-full bg-emerald-400" />
              </div>
              <div className="flex gap-1" role="group" aria-label="Preview size">
                {([["desktop", Monitor, "Desktop"], ["mobile", Smartphone, "Mobile"]] as const).map(([value, Icon, label]) => (
                  <button key={value} type="button" aria-pressed={device === value} aria-label={`${label} preview`} onClick={() => setDevice(value)} className={cn("rounded-md p-1.5 transition-colors", device === value ? "bg-stone-900 text-white" : "text-stone-500 hover:bg-stone-100")}>
                    <Icon className="size-4" />
                  </button>
                ))}
              </div>
            </div>
            <div className="max-h-[calc(100vh-14rem)] overflow-y-auto p-0 lg:p-4">
              <div className={cn("mx-auto overflow-hidden bg-white transition-all duration-300 lg:rounded-xl lg:shadow-lg", device === "mobile" ? "max-w-[390px]" : "max-w-full")}>
                <LandingPageRenderer
                  event={event}
                  config={config}
                  registrationSlot={<p className="rounded-xl border border-dashed border-current p-6 text-center text-sm opacity-70">The registration form and ticket categories appear here on the published page.</p>}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <SaveBar isDirty={isDirty} isSaving={isSaving} onSave={handleSave} saveLabel="Save page" />
    </div>
  );
}
