import { FormField } from "@/components/ui/form-field";
import { ImageUploadField } from "@/components/ui/image-upload-field";
import type { FieldErrors } from "@/types/form";
import type { EventFormValues } from "../types";

interface DetailsStepProps {
  errors?: FieldErrors;
  defaults?: EventFormValues;
}

export function DetailsStep({ errors, defaults }: DetailsStepProps) {
  return (
    <div className="space-y-4">
      <FormField name="organizerName" label="Organizer name" required minLength={2} maxLength={100} defaultValue={defaults?.organizerName} errors={errors?.organizerName} />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="contactEmail" label="Contact email" type="email" required defaultValue={defaults?.contactEmail} errors={errors?.contactEmail} />
        <FormField name="contactPhone" label="Contact phone (optional)" type="tel" defaultValue={defaults?.contactPhone} errors={errors?.contactPhone} />
      </div>
      <ImageUploadField name="banner" label="Event banner" maxSizeMb={5} hint="PNG, JPG or WebP, up to 5 MB" currentUrl={defaults?.bannerUrl} errors={errors?.banner} />
      <ImageUploadField name="logo" label="Event logo" maxSizeMb={2} hint="PNG, JPG or WebP, up to 2 MB" currentUrl={defaults?.logoUrl} errors={errors?.logo} />
    </div>
  );
}
