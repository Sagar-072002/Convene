"use client";

import { CheckCircle2, CircleAlert, ScanLine, Search, Undo2, UserCheck } from "lucide-react";
import { useMemo, useRef, useState, useTransition, type FormEvent } from "react";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { INPUT_BASE } from "@/components/ui/input-styles";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { checkInByCodeAction, setCheckInAction, type CheckedInPerson } from "../actions";

export interface RosterRow {
  id: string;
  fullName: string;
  email: string;
  registrationCode: string;
  ticketCategoryName: string;
  checkedInAt: string | null;
}

type Banner = { tone: "success" | "warning" | "error"; title: string; detail?: string };
type Filter = "all" | "waiting" | "in";

const timeFormatter = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" });

export function CheckInDesk({ eventId, initialRoster }: { eventId: string; initialRoster: RosterRow[] }) {
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [roster, setRoster] = useState(initialRoster);
  const [code, setCode] = useState("");
  const [banner, setBanner] = useState<Banner | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [isPending, startTransition] = useTransition();

  const checkedIn = roster.filter((row) => row.checkedInAt).length;
  const percent = roster.length === 0 ? 0 : Math.round((checkedIn / roster.length) * 100);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return roster.filter((row) => {
      if (filter === "waiting" && row.checkedInAt) return false;
      if (filter === "in" && !row.checkedInAt) return false;
      return !needle || row.fullName.toLowerCase().includes(needle) || row.email.toLowerCase().includes(needle) || row.registrationCode.toLowerCase().includes(needle);
    });
  }, [roster, query, filter]);

  function applyPerson(person: CheckedInPerson) {
    setRoster((current) => current.map((row) => (row.id === person.id ? { ...row, checkedInAt: person.checkedInAt } : row)));
  }

  function handleScan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = code.trim();
    if (!value) return;
    startTransition(async () => {
      const result = await checkInByCodeAction(eventId, value);
      if (!result.ok) {
        setBanner({ tone: "error", title: result.message });
      } else if (result.alreadyCheckedIn) {
        applyPerson(result.person);
        setBanner({ tone: "warning", title: `${result.person.fullName} is already checked in`, detail: `${result.person.ticketCategoryName} · at ${timeFormatter.format(new Date(result.person.checkedInAt ?? Date.now()))}` });
      } else {
        applyPerson(result.person);
        setBanner({ tone: "success", title: `${result.person.fullName} checked in`, detail: result.person.ticketCategoryName });
      }
      setCode("");
      inputRef.current?.focus();
    });
  }

  function toggle(row: RosterRow) {
    startTransition(async () => {
      const result = await setCheckInAction(eventId, row.id, !row.checkedInAt);
      if (result.ok) {
        applyPerson(result.person);
        toast.success(row.checkedInAt ? `${row.fullName} marked as not checked in.` : `${row.fullName} checked in.`);
      } else {
        toast.error(result.message);
      }
    });
  }

  const bannerStyles = {
    success: { box: "border-emerald-300 bg-emerald-50 text-emerald-900", icon: CheckCircle2 },
    warning: { box: "border-accent-300 bg-accent-50 text-accent-800", icon: CircleAlert },
    error: { box: "border-red-300 bg-red-50 text-red-800", icon: CircleAlert },
  } as const;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-stone-900">Check-in</h2>
        <p className="text-sm text-stone-500">Scan each ticket&apos;s QR code, or type the registration ID, as people arrive.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <div className="p-5">
            <form onSubmit={handleScan} className="space-y-3">
              <label htmlFor="scan-input" className="flex items-center gap-2 text-sm font-medium text-stone-800">
                <ScanLine className="size-4 text-brand-600" aria-hidden="true" />
                Registration ID or scanned ticket
              </label>
              <div className="flex gap-2">
                <input
                  id="scan-input"
                  ref={inputRef}
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  autoFocus
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="CNV-XXXXXXXX"
                  className={cn(INPUT_BASE, "h-12 border-stone-300 font-mono text-base tracking-wider")}
                />
                <Button type="submit" size="lg" isLoading={isPending} leftIcon={<UserCheck className="size-4" />}>
                  Check in
                </Button>
              </div>
            </form>

            {banner && (
              <div role={banner.tone === "error" ? "alert" : "status"} className={cn("mt-4 flex items-start gap-3 rounded-lg border p-4", bannerStyles[banner.tone].box)}>
                {(() => {
                  const Icon = bannerStyles[banner.tone].icon;
                  return <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />;
                })()}
                <div>
                  <p className="font-semibold">{banner.title}</p>
                  {banner.detail && <p className="text-sm opacity-90">{banner.detail}</p>}
                </div>
              </div>
            )}
          </div>
        </Card>

        <Card>
          <div className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Checked in</p>
            <p className="mt-2 font-display text-4xl font-semibold leading-none text-stone-900">
              {checkedIn}
              <span className="text-2xl text-stone-400"> / {roster.length}</span>
            </p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-stone-100" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Checked in">
              <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${percent}%` }} />
            </div>
            <p className="mt-2 text-xs text-stone-500">{percent}% of registered participants have arrived</p>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Roster" description="Search by name, email or ID. Use this when someone has no QR code." />
        <div className="flex flex-col gap-3 border-b border-stone-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" aria-hidden="true" />
            <label htmlFor="roster-search" className="sr-only">
              Search the roster
            </label>
            <input id="roster-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search participants" className={cn(INPUT_BASE, "h-9 border-stone-300 pl-9")} />
          </div>
          <div className="flex gap-1" role="group" aria-label="Filter roster">
            {([["all", "Everyone"], ["waiting", "Waiting"], ["in", "Checked in"]] as const).map(([value, label]) => (
              <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={cn("rounded-md px-3 py-1.5 text-xs font-medium transition-colors", filter === value ? "bg-stone-900 text-white" : "text-stone-600 hover:bg-stone-200/60")}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-stone-500">{roster.length === 0 ? "No one has registered yet." : "No one matches."}</p>
        ) : (
          <ul className="max-h-[560px] divide-y divide-stone-100 overflow-y-auto">
            {visible.map((row) => (
              <li key={row.id} className="flex items-center gap-3 px-4 py-3">
                <Avatar name={row.fullName} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-stone-900">{row.fullName}</p>
                  <p className="truncate text-xs text-stone-500">
                    {row.email} · <span className="font-mono">{row.registrationCode}</span>
                  </p>
                </div>
                <Badge tone="brand" className="hidden sm:inline-flex">
                  {row.ticketCategoryName}
                </Badge>
                {row.checkedInAt ? (
                  <div className="flex items-center gap-2">
                    <Badge tone="success" dot>
                      In at {timeFormatter.format(new Date(row.checkedInAt))}
                    </Badge>
                    <button type="button" onClick={() => toggle(row)} disabled={isPending} aria-label={`Undo check-in for ${row.fullName}`} className="rounded-md p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 disabled:opacity-50">
                      <Undo2 className="size-4" />
                    </button>
                  </div>
                ) : (
                  <Button type="button" size="sm" variant="secondary" onClick={() => toggle(row)} disabled={isPending}>
                    Check in
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
