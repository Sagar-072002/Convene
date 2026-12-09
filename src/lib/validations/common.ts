/** Phone numbers: optional leading +, then 10-15 digits (spaces and dashes are stripped first). */
export const PHONE_PATTERN = /^\+?[0-9]{10,15}$/;
export const PHONE_ERROR_MESSAGE = "Enter a valid phone number (10-15 digits)";

export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function normalizePhone(value: string): string {
  return value.replace(/[\s-]/g, "");
}
