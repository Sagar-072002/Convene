import Image from "next/image";

import { Button } from "@/components/ui/button";
import { logoutAction } from "../actions";

interface DashboardHeaderProps {
  organizationName: string;
  logoUrl: string | null;
}

export function DashboardHeader({ organizationName, logoUrl }: DashboardHeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <span className="text-lg font-bold tracking-tight text-indigo-600">Convene</span>
        <div className="flex items-center gap-3">
          {logoUrl && (
            <Image
              src={logoUrl}
              alt={`${organizationName} logo`}
              width={32}
              height={32}
              unoptimized
              className="h-8 w-8 rounded-full object-cover ring-1 ring-slate-200"
            />
          )}
          <span className="hidden text-sm text-slate-600 sm:inline">{organizationName}</span>
          <form action={logoutAction}>
            <Button type="submit" variant="secondary">
              Log out
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
