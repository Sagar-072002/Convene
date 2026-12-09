import type { Metadata } from "next";

import { LoginForm } from "@/modules/auth/components/login-form";

export const metadata: Metadata = { title: "Log in | Convene" };

export default function LoginPage() {
  return (
    <>
      <h1 className="mb-6 text-center text-xl font-semibold text-slate-900">Log in to your organization</h1>
      <LoginForm />
    </>
  );
}
