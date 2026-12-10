"use client";

import { Lock, Mail } from "lucide-react";
import { startTransition, useActionState, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { adminLoginAction } from "@/modules/auth/actions";
import { INITIAL_FORM_STATE } from "@/types/form";

export function AdminLoginForm() {
  const [state, formAction, isPending] = useActionState(adminLoginAction, INITIAL_FORM_STATE);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <Alert message={state.message} />
      <FormField name="email" label="Admin email" type="email" icon={Mail} autoComplete="username" required errors={state.fieldErrors?.email} />
      <FormField name="password" label="Password" type="password" icon={Lock} autoComplete="current-password" required errors={state.fieldErrors?.password} />
      <Button type="submit" size="lg" isLoading={isPending} className="w-full">
        {isPending ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
