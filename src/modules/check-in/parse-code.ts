const CODE_PATTERN = /CNV-[2-9A-HJKMNP-Z]{8}/i;

/**
 * Finds a registration ID in whatever was typed or scanned: the bare code ("CNV-7K3M9QXA"),
 * the ticket's confirmation link (which a QR scanner types in), or text around either.
 * Returns the code in canonical upper case, or null.
 */
export function parseRegistrationCode(input: string): string | null {
  const match = CODE_PATTERN.exec(input.trim());
  return match ? match[0].toUpperCase() : null;
}
