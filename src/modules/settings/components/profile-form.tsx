"use client";

import { Building2, Mail, Phone } from "lucide-react";
import Image from "next/image";
import { startTransition, useActionState, useEffect, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { ImageUploadField } from "@/components/ui/image-upload-field";
import { TextareaField } from "@/components/ui/textarea-field";
import { useToast } from "@/components/ui/toast";
import { INITIAL_FORM_STATE } from "@/types/form";
import { updateProfileAction } from "../actions";

interface ProfileFormProps {
  defaults: { name: string; email: string; phone: string; description: string; logoUrl: string | null };
}

export function ProfileForm({ defaults }: ProfileFormProps) {
  const toast = useToast();
  const [state, formAction, isPending] = useActionState(updateProfileAction, INITIAL_FORM_STATE);
  const errors = state.fieldErrors;

  useEffect(() => {
    if (state.success) toast.success(state.success);
  }, [state, toast]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <Alert message={state.message} />
      <div className="flex items-center gap-4">
        {defaults.logoUrl ? <Image src={defaults.logoUrl} alt="Current logo" width={56} height={56} unoptimized className="size-14 rounded-lg object-cover ring-1 ring-stone-200" /> : <Avatar name={defaults.name} size="lg" />}
        <div className="min-w-0 flex-1">
          <ImageUploadField name="logo" label="Logo" maxSizeMb={1} currentUrl={defaults.logoUrl} errors={errors?.logo} />
        </div>
      </div>
      {defaults.logoUrl && (
        <label className="flex items-center gap-2 text-sm text-stone-600">
          <input type="checkbox" name="removeLogo" className="size-4 accent-brand-600" />
          Remove the current logo
        </label>
      )}
      <FormField name="name" label="Organization name" icon={Building2} defaultValue={defaults.name} required errors={errors?.name} />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField name="emailDisplay" label="Email" icon={Mail} defaultValue={defaults.email} disabled hint="Your login email cannot be changed here." />
        <FormField name="phone" label="Phone" type="tel" icon={Phone} defaultValue={defaults.phone} required errors={errors?.phone} />
      </div>
      <TextareaField name="description" label="Description" rows={3} maxLength={500} defaultValue={defaults.description} errors={errors?.description} />
      <div className="flex justify-end">
        <Button type="submit" isLoading={isPending}>
          Save profile
        </Button>
      </div>
    </form>
  );
}
