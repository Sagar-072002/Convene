import type { Metadata } from "next";

import { LoginForm } from "@/modules/auth/components/login-form";

export const metadata: Metadata = { title: "Log in | Convene" };

export default function LoginPage() {
  return (
    <>
      <h1 className="font-display text-4xl font-semibold tracking-tight text-stone-900">Welcome back</h1>
      <p className="mb-8 mt-1.5 text-sm text-stone-500">Log in to manage your events and registrations.</p>
      <LoginForm />
    </>
  );
}
