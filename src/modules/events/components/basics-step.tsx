import { FormField } from "@/components/ui/form-field";
import { SelectField } from "@/components/ui/select-field";
import { TextareaField } from "@/components/ui/textarea-field";
import { EVENT_CATEGORIES } from "@/lib/validations/event";
import type { FieldErrors } from "@/types/form";

export function BasicsStep({ errors }: { errors?: FieldErrors }) {
  return (
    <div className="space-y-4">
      <FormField name="name" label="Event name" required minLength={3} maxLength={120} errors={errors?.name} />
      <SelectField
        name="category"
        label="Category"
        options={EVENT_CATEGORIES}
        placeholder="Select a category"
        defaultValue=""
        required
        errors={errors?.category}
      />
      <TextareaField
        name="description"
        label="Description"
        rows={5}
        required
        minLength={10}
        maxLength={5000}
        errors={errors?.description}
      />
    </div>
  );
}
