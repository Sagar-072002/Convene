"use server";

import { revalidatePath } from "next/cache";

import { getCurrentOrganization } from "@/lib/auth/session";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { readString } from "@/lib/form-data";
import { prisma } from "@/lib/prisma";
import { saveImageFromForm, storage, UploadError } from "@/lib/storage";
import { changePasswordSchema, profileSchema } from "@/lib/validations/settings";
import type { FormState } from "@/types/form";

export async function updateProfileAction(_prevState: FormState, formData: FormData): Promise<FormState> {
  const organization = await getCurrentOrganization();
  if (!organization || organization.role !== "ORGANIZER") return { message: "Please log in again." };

  const parsed = profileSchema.safeParse({
    name: readString(formData, "name"),
    phone: readString(formData, "phone"),
    description: readString(formData, "description") || undefined,
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  let newLogoUrl: string | null = null;
  try {
    newLogoUrl = await saveImageFromForm(formData.get("logo"), "logo");
  } catch (error) {
    if (error instanceof UploadError) return { fieldErrors: { logo: [error.message] } };
    throw error;
  }

  const removeLogo = formData.get("removeLogo") === "on";
  const nextLogoUrl = newLogoUrl ?? (removeLogo ? null : organization.logoUrl);

  try {
    await prisma.organization.update({
      where: { id: organization.id },
      data: { name: parsed.data.name, phone: parsed.data.phone, description: parsed.data.description ?? null, logoUrl: nextLogoUrl },
    });
  } catch (error) {
    if (newLogoUrl) await storage.remove(newLogoUrl);
    console.error("Profile update failed", error);
    return { message: "Could not save your changes. Please try again." };
  }

  // The old file is only deleted once the new profile is safely saved.
  if (organization.logoUrl && organization.logoUrl !== nextLogoUrl) await storage.remove(organization.logoUrl);

  revalidatePath("/dashboard", "layout");
  return { success: "Profile saved." };
}

export async function changePasswordAction(_prevState: FormState, formData: FormData): Promise<FormState> {
  const organization = await getCurrentOrganization();
  if (!organization || organization.role !== "ORGANIZER") return { message: "Please log in again." };

  const parsed = changePasswordSchema.safeParse({
    currentPassword: readString(formData, "currentPassword"),
    newPassword: readString(formData, "newPassword"),
    confirmPassword: readString(formData, "confirmPassword"),
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const account = await prisma.organization.findUnique({ where: { id: organization.id }, select: { passwordHash: true } });
  const currentMatches = await verifyPassword(parsed.data.currentPassword, account?.passwordHash ?? null);
  if (!currentMatches) return { fieldErrors: { currentPassword: ["That is not your current password"] } };

  await prisma.organization.update({ where: { id: organization.id }, data: { passwordHash: await hashPassword(parsed.data.newPassword) } });
  return { success: "Password changed." };
}
