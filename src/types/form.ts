export type FieldErrors = Record<string, string[] | undefined>;

export interface FormState {
  message?: string;
  fieldErrors?: FieldErrors;
  /** Set when the action succeeded and the page stays open (e.g. saving settings). */
  success?: string;
}

export const INITIAL_FORM_STATE: FormState = {};
