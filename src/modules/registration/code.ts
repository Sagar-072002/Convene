import { randomInt } from "node:crypto";

// No 0/O or 1/I/L, so codes are easy to read out and type.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const CODE_LENGTH = 8;

/** Unique-looking registration ID such as "CNV-7K3M9QXA". Uniqueness is enforced by the database. */
export function generateRegistrationCode(): string {
  let code = "";
  for (let index = 0; index < CODE_LENGTH; index++) {
    code += ALPHABET[randomInt(ALPHABET.length)];
  }
  return `CNV-${code}`;
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!domain) return "***";
  return `${local.slice(0, 1)}***@${domain}`;
}
