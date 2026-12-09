"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { LandingPageConfig } from "@/lib/validations/landing-page";
import { saveLandingPageAction } from "../../actions";
import { LandingPageRenderer, type LandingEventInfo } from "../renderer/landing-page-renderer";
import { PageSettingsEditor } from "./page-settings-editor";
import { SectionList } from "./section-list";

type EditorTab = "sections" | "settings";
type MobileView = "edit" | "preview";

interface LandingPageEditorProps {
  eventId: string;
  event: LandingEventInfo;
  initialConfig: LandingPageConfig;
}

export function LandingPageEditor({ eventId, event, initialConfig }: LandingPageEditorProps) {
  const [config, setConfig] = useState(initialConfig);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(initialConfig));
  const [tab, setTab] = useState<EditorTab>("sections");
  const [mobileView, setMobileView] = useState<MobileView>("edit");
  const [message, setMessage] = useState<{ kind: "error" | "success"; text: string } | null>(null);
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
    setMessage(null);
    startSaving(async () => {
      const result = await saveLandingPageAction(eventId, config);
      if (result.ok) {
        setSavedSnapshot(JSON.stringify(config));
        setMessage({ kind: "success", text: "Saved." });
      } else {
        setMessage({ kind: "error", text: result.message });
      }
    });
  }

  const tabClass = (active: boolean) =>
    `flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${active ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/dashboard/events/${eventId}`} className="text-sm font-medium text-indigo-600 hover:underline">
          ← Back to event
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">{isDirty ? "Unsaved changes" : "All changes saved"}</span>
          <Link
            href={`/dashboard/events/${eventId}/preview`}
            target="_blank"
            className="rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
          >
            Full preview
          </Link>
          <Button type="button" onClick={handleSave} isLoading={isSaving} disabled={!isDirty}>
            Save
          </Button>
        </div>
      </div>

      {message?.kind === "error" && <Alert message={message.text} />}
      {message?.kind === "success" && <p role="status" className="text-sm text-green-700">{message.text}</p>}

      <div className="flex gap-2 lg:hidden">
        <button type="button" onClick={() => setMobileView("edit")} className={tabClass(mobileView === "edit")}>
          Edit
        </button>
        <button type="button" onClick={() => setMobileView("preview")} className={tabClass(mobileView === "preview")}>
          Preview
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <div className={`space-y-4 ${mobileView === "edit" ? "block" : "hidden"} lg:block`}>
          <div className="flex gap-2">
            <button type="button" onClick={() => setTab("sections")} className={tabClass(tab === "sections")}>
              Sections
            </button>
            <button type="button" onClick={() => setTab("settings")} className={tabClass(tab === "settings")}>
              Header & style
            </button>
          </div>
          {tab === "sections" ? (
            <SectionList sections={config.sections} eventId={eventId} onChange={(sections) => setConfig({ ...config, sections })} />
          ) : (
            <PageSettingsEditor config={config} eventId={eventId} onChange={setConfig} />
          )}
        </div>

        <div className={`${mobileView === "preview" ? "block" : "hidden"} lg:block`}>
          <div className="overflow-hidden rounded-xl ring-1 ring-slate-300 lg:sticky lg:top-4 lg:max-h-[85vh] lg:overflow-y-auto">
            <LandingPageRenderer
              event={event}
              config={config}
              registrationSlot={
                <p className="rounded-xl border border-dashed border-current p-6 text-center text-sm opacity-70">
                  The registration form and ticket categories appear here on the published page.
                </p>
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
