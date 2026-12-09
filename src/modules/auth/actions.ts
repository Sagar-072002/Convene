"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";

import { AUTH_ROUTES } from "@/lib/auth/constants";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { saveImageFromForm, storage, UploadError } from "@/lib/storage";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import type { FormState } from "@/types/form";

const INVALID_CREDENTIALS_MESSAGE = "Invalid email or password.";

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function registerAction(_prevState: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse({
    name: readString(formData, "name"),
    email: readString(formData, "email"),
    phone: readString(formData, "phone"),
    password: readString(formData, "password"),
    confirmPassword: readString(formData, "confirmPassword"),
    description: readString(formData, "description") || undefined,
  });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { name, email, phone, password, description } = parsed.data;

  let logoUrl: string | null = null;
  try {
    logoUrl = await saveImageFromForm(formData.get("logo"), "logo");
  } catch (error) {
    if (error instanceof UploadError) return { fieldErrors: { logo: [error.message] } };
    throw error;
  }

  let organizationId: string;
  try {
    const organization = await prisma.organization.create({
      data: { name, email, phone, description, logoUrl, passwordHash: await hashPassword(password) },
      select: { id: true, role: true },
    });
    organizationId = organization.id;
    await createSession({ sub: organization.id, role: organization.role });
  } catch (error) {
    // Do not leave an orphaned file behind when the account was not created.
    if (logoUrl) await storage.remove(logoUrl);
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { fieldErrors: { email: ["An account with this email already exists"] } };
    }
    console.error("Organization registration failed", error);
    return { message: "Something went wrong. Please try again." };
  }

  console.info("Organization registered", { organizationId });
  redirect(AUTH_ROUTES.afterLogin);
}

export async function loginAction(_prevState: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: readString(formData, "email"),
    password: readString(formData, "password"),
  });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const organization = await prisma.organization.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, role: true, passwordHash: true, isActive: true },
  });

  const passwordMatches = await verifyPassword(parsed.data.password, organization?.passwordHash ?? null);
  if (!organization || !passwordMatches) {
    return { message: INVALID_CREDENTIALS_MESSAGE };
  }
  if (!organization.isActive) {
    return { message: "This account has been deactivated. Contact support." };
  }

  await createSession({ sub: organization.id, role: organization.role });
  redirect(AUTH_ROUTES.afterLogin);
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect(AUTH_ROUTES.login);
}
