"use client";

import { Lock } from "lucide-react";
import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { useToast } from "@/components/ui/toast";
import { INITIAL_FORM_STATE } from "@/types/form";
import { changePasswordAction } from "../actions";

export function PasswordForm() {
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(changePasswordAction, INITIAL_FORM_STATE);
  const errors = state.fieldErrors;

  useEffect(() => {
    if (state.success) {
      toast.success(state.success);
      formRef.current?.reset();
    }
  }, [state, toast]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5" noValidate>
      <Alert message={state.message} />
      <FormField name="currentPassword" label="Current password" type="password" icon={Lock} autoComplete="current-password" required errors={errors?.currentPassword} />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField name="newPassword" label="New password" type="password" icon={Lock} autoComplete="new-password" required hint="8+ characters with a letter and a number" errors={errors?.newPassword} />
        <FormField name="confirmPassword" label="Confirm new password" type="password" icon={Lock} autoComplete="new-password" required errors={errors?.confirmPassword} />
      </div>
      <div className="flex justify-end">
        <Button type="submit" isLoading={isPending}>
          Change password
        </Button>
      </div>
    </form>
  );
}
