/** Reads a text field from a form submission; missing fields and file uploads become an empty string. */
export function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}
