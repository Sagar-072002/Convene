"use client";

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
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Alert message={state.message} />
      <FormField name="email" label="Admin email" type="email" autoComplete="username" required errors={state.fieldErrors?.email} />
      <FormField name="password" label="Password" type="password" autoComplete="current-password" required errors={state.fieldErrors?.password} />
      <Button type="submit" isLoading={isPending} className="w-full">
        Log in
      </Button>
    </form>
  );
}
