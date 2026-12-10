"use client";

import { CornerDownLeft, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { cn } from "@/lib/cn";

export interface PaletteItem {
  label: string;
  href: string;
  /** Group heading, e.g. "Pages" or "Events". */
  group: string;
  /** Short secondary text, such as an event's status. */
  hint?: string;
}

interface CommandPaletteProps {
  items: PaletteItem[];
}

/** Ctrl/Cmd+K quick switcher: jump to any page or event without clicking through menus. */
export function CommandPalette({ items }: CommandPaletteProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? items.filter((item) => item.label.toLowerCase().includes(needle) || item.hint?.toLowerCase().includes(needle)) : items;
  }, [items, query]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      // Wait for the input to mount before focusing it.
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  function go(item: PaletteItem | undefined) {
    if (!item) return;
    setOpen(false);
    router.push(item.href);
  }

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") setOpen(false);
    else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      go(results[activeIndex]);
    }
  }

  let lastGroup = "";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden h-9 w-72 items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-500 transition-colors hover:border-stone-400 sm:flex"
        aria-label="Search pages and events"
      >
        <Search className="size-4" aria-hidden="true" />
        <span className="flex-1 text-left">Search events and pages</span>
        <kbd className="rounded border border-stone-300 bg-stone-50 px-1.5 py-0.5 font-mono text-[10px] text-stone-500">Ctrl K</kbd>
      </button>
      <button type="button" onClick={() => setOpen(true)} className="rounded-lg p-2 text-stone-600 hover:bg-stone-200/60 sm:hidden" aria-label="Search pages and events">
        <Search className="size-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Search">
          <div className="absolute inset-0 animate-fade-in bg-stone-900/40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="relative w-full max-w-xl animate-slide-up overflow-hidden rounded-xl border border-stone-300 bg-white shadow-2xl">
            <div className="flex items-center gap-3 border-b border-stone-200 px-4">
              <Search className="size-4 text-stone-400" aria-hidden="true" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={onInputKeyDown}
                placeholder="Search events and pages..."
                className="h-12 flex-1 bg-transparent text-sm text-stone-900 outline-none placeholder:text-stone-400"
                aria-label="Search"
              />
              <kbd className="rounded border border-stone-300 bg-stone-50 px-1.5 py-0.5 font-mono text-[10px] text-stone-500">Esc</kbd>
            </div>
            <ul className="max-h-80 overflow-y-auto p-2" role="listbox">
              {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-stone-500">Nothing matches &quot;{query}&quot;.</li>}
              {results.map((item, index) => {
                const showGroup = item.group !== lastGroup;
                lastGroup = item.group;
                return (
                  <li key={item.href + item.label} role="presentation">
                    {showGroup && <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-stone-400 first:pt-1">{item.group}</p>}
                    <button
                      type="button"
                      role="option"
                      aria-selected={index === activeIndex}
                      onMouseMove={() => setActiveIndex(index)}
                      onClick={() => go(item)}
                      className={cn("flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm", index === activeIndex ? "bg-brand-50 text-brand-900" : "text-stone-700")}
                    >
                      <span className="truncate font-medium">{item.label}</span>
                      <span className="flex shrink-0 items-center gap-2 text-xs text-stone-500">
                        {item.hint}
                        {index === activeIndex && <CornerDownLeft className="size-3.5" aria-hidden="true" />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
