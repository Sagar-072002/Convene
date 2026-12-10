"use client";

import { TriangleAlert } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/cn";
import { Button } from "./button";
import { INPUT_BASE } from "./input-styles";

export interface ConfirmOptions {
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** "danger" makes the confirm button red, for destructive actions. */
  tone?: "default" | "danger";
  /** The user must type this exact text before the confirm button unlocks (e.g. an event name). */
  requireText?: string;
}

type Confirm = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<Confirm | null>(null);

interface PendingConfirm extends ConfirmOptions {
  resolve: (confirmed: boolean) => void;
}

/** Replaces window.confirm with an in-page modal. Usage: `if (!(await confirm({ title, message }))) return;` */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<PendingConfirm | null>(null);
  const [typed, setTyped] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const messageId = useId();

  const confirm = useCallback<Confirm>((options) => {
    return new Promise<boolean>((resolve) => {
      previouslyFocused.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setTyped("");
      setPending({ ...options, resolve });
    });
  }, []);

  const close = useCallback(
    (confirmed: boolean) => {
      pending?.resolve(confirmed);
      setPending(null);
      previouslyFocused.current?.focus();
    },
    [pending],
  );

  useEffect(() => {
    if (!pending) return;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        close(false);
        return;
      }
      // Keep keyboard focus inside the dialog while it is open.
      if (event.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled])");
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", onKeyDown);
    // Focus the text box when one is required, otherwise the safe choice: Cancel.
    requestAnimationFrame(() => dialogRef.current?.querySelector<HTMLElement>(pending.requireText ? "input" : "[data-autofocus]")?.focus());
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [pending, close]);

  const danger = pending?.tone === "danger";
  const unlocked = !pending?.requireText || typed === pending.requireText;

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {pending && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4">
          <div className="absolute inset-0 animate-fade-in bg-stone-900/50" onClick={() => close(false)} aria-hidden="true" />
          <div ref={dialogRef} role="alertdialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={messageId} className="relative w-full max-w-md animate-slide-up rounded-xl border border-stone-200 bg-white p-6 shadow-2xl">
            <div className="flex gap-4">
              {danger && (
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600" aria-hidden="true">
                  <TriangleAlert className="size-5" />
                </span>
              )}
              <div className="min-w-0">
                <h2 id={titleId} className="font-display text-xl font-semibold text-stone-900">
                  {pending.title}
                </h2>
                <div id={messageId} className="mt-2 text-sm leading-relaxed text-stone-600">
                  {pending.message}
                </div>
              </div>
            </div>

            {pending.requireText && (
              <div className="mt-5">
                <label htmlFor="confirm-text" className="mb-1.5 block text-xs font-medium text-stone-600">
                  Type <span className="font-semibold text-stone-900">{pending.requireText}</span> to confirm
                </label>
                <input
                  id="confirm-text"
                  value={typed}
                  onChange={(event) => setTyped(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && unlocked) close(true);
                  }}
                  autoComplete="off"
                  className={cn(INPUT_BASE, "h-10 border-stone-300", danger && "focus:border-red-500 focus:ring-red-500/20")}
                />
              </div>
            )}

            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="secondary" data-autofocus onClick={() => close(false)}>
                {pending.cancelLabel ?? "Cancel"}
              </Button>
              <Button type="button" variant={danger ? "danger" : "primary"} disabled={!unlocked} onClick={() => close(true)}>
                {pending.confirmLabel ?? "Confirm"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): Confirm {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error("useConfirm must be used inside ConfirmProvider");
  return confirm;
}
