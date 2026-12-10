import type { Metadata } from "next";

import { LoginForm } from "@/modules/auth/components/login-form";

export const metadata: Metadata = { title: "Log in | Convene" };

export default function LoginPage() {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Welcome back</h1>
      <p className="mb-8 mt-1.5 text-sm text-slate-500">Log in to manage your events and registrations.</p>
      <LoginForm />
    </>
  );
}
