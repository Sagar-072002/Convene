import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";

import { Logo } from "@/components/layout/logo";
import { AdminLoginForm } from "@/modules/admin/components/admin-login-form";

export const metadata: Metadata = { title: "Admin login | Convene", robots: { index: false } };

export default function AdminLoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-10">
      <div className="pointer-events-none absolute -right-32 -top-32 size-[32rem] rounded-full bg-indigo-600/25 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-40 -left-24 size-[28rem] rounded-full bg-violet-600/20 blur-3xl" aria-hidden="true" />

      <div className="relative w-full max-w-md animate-slide-up">
        <div className="mb-8 flex justify-center">
          <Logo light />
        </div>
        <div className="rounded-2xl bg-white p-8 shadow-2xl ring-1 ring-white/10">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600" aria-hidden="true">
              <ShieldCheck className="size-5" />
            </span>
            <div>
              <h1 className="text-lg font-semibold text-slate-900">Platform admin</h1>
              <p className="text-sm text-slate-500">Restricted area. Sign in to continue.</p>
            </div>
          </div>
          <AdminLoginForm />
        </div>
      </div>
    </main>
  );
}
