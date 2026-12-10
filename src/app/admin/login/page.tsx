import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";

import { Logo } from "@/components/layout/logo";
import { AdminLoginForm } from "@/modules/admin/components/admin-login-form";

export const metadata: Metadata = { title: "Admin login | Convene", robots: { index: false } };

export default function AdminLoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-brand-950 px-4 py-10">
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-20 [filter:invert(1)]" aria-hidden="true" />
      <div className="relative w-full max-w-md animate-slide-up">
        <div className="mb-8 flex justify-center">
          <Logo light />
        </div>
        <div className="rounded-xl bg-white p-8 shadow-2xl">
          <div className="mb-6 flex items-center gap-3">
            <ShieldCheck className="size-6 text-brand-700" aria-hidden="true" />
            <div>
              <h1 className="font-display text-2xl font-semibold text-stone-900">Platform admin</h1>
              <p className="text-sm text-stone-500">Restricted area. Sign in to continue.</p>
            </div>
          </div>
          <AdminLoginForm />
        </div>
      </div>
    </main>
  );
}
