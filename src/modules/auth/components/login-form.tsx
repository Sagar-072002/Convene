"use client";

import Link from "next/link";
import { startTransition, useActionState, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { AUTH_ROUTES } from "@/lib/auth/constants";
import { loginAction } from "../actions";
import { INITIAL_FORM_STATE } from "@/types/form";

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, INITIAL_FORM_STATE);

  // Submitting through a transition (instead of the form's action prop) keeps what was typed when the server rejects the form.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Alert message={state.message} />
      <FormField name="email" label="Email" type="email" autoComplete="email" required errors={state.fieldErrors?.email} />
      <FormField
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        required
        errors={state.fieldErrors?.password}
      />
      <Button type="submit" isLoading={isPending} className="w-full">
        Log in
      </Button>
      <p className="text-center text-sm text-slate-600">
        New to Convene?{" "}
        <Link href={AUTH_ROUTES.register} className="font-semibold text-indigo-600 hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
