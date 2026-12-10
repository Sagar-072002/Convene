import type { Metadata } from "next";

import { RegisterForm } from "@/modules/auth/components/register-form";

export const metadata: Metadata = { title: "Create account | Convene" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Create your organization</h1>
      <p className="mb-8 mt-1.5 text-sm text-slate-500">Set up your account to start publishing events in minutes.</p>
      <RegisterForm />
    </>
  );
}
