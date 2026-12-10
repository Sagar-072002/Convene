"use client";

import Link from "next/link";
import { startTransition, useActionState, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { ImageUploadField } from "@/components/ui/image-upload-field";
import { AUTH_ROUTES } from "@/lib/auth/constants";
import { registerAction } from "../actions";
import { INITIAL_FORM_STATE } from "@/types/form";

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(registerAction, INITIAL_FORM_STATE);

  // Submitting through a transition (instead of the form's action prop) keeps what was typed when the server rejects the form.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }
  const errors = state.fieldErrors;

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Alert message={state.message} />
      <FormField name="name" label="Organization name" autoComplete="organization" required errors={errors?.name} />
      <FormField name="email" label="Email" type="email" autoComplete="email" required errors={errors?.email} />
      <FormField name="phone" label="Phone" type="tel" autoComplete="tel" required errors={errors?.phone} />
      <FormField
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        required
        errors={errors?.password}
      />
      <FormField
        name="confirmPassword"
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        required
        errors={errors?.confirmPassword}
      />
      <ImageUploadField name="logo" label="Logo" maxSizeMb={2} hint="PNG, JPG or WebP, up to 2 MB" errors={errors?.logo} />
      <div className="space-y-1.5">
        <label htmlFor="description" className="block text-sm font-medium text-slate-700">
          Description <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          maxLength={500}
          className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none focus:ring-2 focus:ring-indigo-500"
        />
        {errors?.description && <p className="text-xs text-red-600">{errors.description[0]}</p>}
      </div>
      <Button type="submit" isLoading={isPending} className="w-full">
        Create account
      </Button>
      <p className="text-center text-sm text-slate-600">
        Already registered?{" "}
        <Link href={AUTH_ROUTES.login} className="font-semibold text-indigo-600 hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
