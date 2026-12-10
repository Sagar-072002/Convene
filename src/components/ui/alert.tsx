import { CircleAlert, Info, CheckCircle2 } from "lucide-react";

import { cn } from "@/lib/cn";

type AlertTone = "error" | "info" | "success";

const STYLES: Record<AlertTone, { box: string; icon: typeof Info }> = {
  error: { box: "border-red-200 bg-red-50 text-red-800", icon: CircleAlert },
  info: { box: "border-sky-200 bg-sky-50 text-sky-800", icon: Info },
  success: { box: "border-emerald-200 bg-emerald-50 text-emerald-800", icon: CheckCircle2 },
};

interface AlertProps {
  message?: string;
  tone?: AlertTone;
  className?: string;
}

export function Alert({ message, tone = "error", className }: AlertProps) {
  if (!message) return null;
  const { box, icon: Icon } = STYLES[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm", box, className)}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
