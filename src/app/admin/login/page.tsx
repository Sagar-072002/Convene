import type { Metadata } from "next";

import { AdminLoginForm } from "@/modules/admin/components/admin-login-form";

export const metadata: Metadata = { title: "Admin login | Convene", robots: { index: false } };

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-900 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg sm:p-8">
        <p className="mb-1 text-center text-2xl font-bold tracking-tight text-indigo-600">Convene</p>
        <h1 className="mb-6 text-center text-sm font-medium uppercase tracking-wide text-slate-500">Platform admin</h1>
        <AdminLoginForm />
      </div>
    </main>
  );
}
