"use client";

import { Building2, Lock, Mail, Phone } from "lucide-react";
import Link from "next/link";
import { startTransition, useActionState, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { ImageUploadField } from "@/components/ui/image-upload-field";
import { TextareaField } from "@/components/ui/textarea-field";
import { AUTH_ROUTES } from "@/lib/auth/constants";
import { INITIAL_FORM_STATE } from "@/types/form";
import { registerAction } from "../actions";

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(registerAction, INITIAL_FORM_STATE);
  const errors = state.fieldErrors;

  // Submitting through a transition (instead of the form's action prop) keeps what was typed when the server rejects the form.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <Alert message={state.message} />
      <FormField name="name" label="Organization name" icon={Building2} autoComplete="organization" required errors={errors?.name} />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField name="email" label="Email" type="email" icon={Mail} autoComplete="email" required errors={errors?.email} />
        <FormField name="phone" label="Phone" type="tel" icon={Phone} autoComplete="tel" required errors={errors?.phone} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField name="password" label="Password" type="password" icon={Lock} autoComplete="new-password" required hint="8+ characters with a letter and a number" errors={errors?.password} />
        <FormField name="confirmPassword" label="Confirm password" type="password" icon={Lock} autoComplete="new-password" required errors={errors?.confirmPassword} />
      </div>
      <ImageUploadField name="logo" label="Logo" maxSizeMb={1} hint="PNG, JPG or WebP, up to 1 MB" errors={errors?.logo} />
      <TextareaField name="description" label="Description (optional)" rows={3} maxLength={500} placeholder="Tell people about your organization" errors={errors?.description} />
      <Button type="submit" size="lg" isLoading={isPending} className="w-full">
        {isPending ? "Creating account..." : "Create account"}
      </Button>
      <p className="text-center text-sm text-slate-600">
        Already registered?{" "}
        <Link href={AUTH_ROUTES.login} className="font-semibold text-indigo-600 hover:text-indigo-700">
          Log in
        </Link>
      </p>
    </form>
  );
}
