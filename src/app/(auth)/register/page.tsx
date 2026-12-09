import type { Metadata } from "next";

import { RegisterForm } from "@/modules/auth/components/register-form";

export const metadata: Metadata = { title: "Create account | Convene" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="mb-6 text-center text-xl font-semibold text-slate-900">Create your organization account</h1>
      <RegisterForm />
    </>
  );
}
