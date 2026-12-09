import { Button } from "@/components/ui/button";
import { logoutAction } from "../actions";

interface DashboardHeaderProps {
  organizationName: string;
}

export function DashboardHeader({ organizationName }: DashboardHeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <span className="text-lg font-bold tracking-tight text-indigo-600">Convene</span>
        <div className="flex items-center gap-3">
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
