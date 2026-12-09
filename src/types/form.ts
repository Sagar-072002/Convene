export type FieldErrors = Record<string, string[] | undefined>;

export interface FormState {
  message?: string;
  fieldErrors?: FieldErrors;
}

export const INITIAL_FORM_STATE: FormState = {};
