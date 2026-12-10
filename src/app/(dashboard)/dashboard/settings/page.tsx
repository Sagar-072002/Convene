import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";
import { PasswordForm } from "@/modules/settings/components/password-form";
import { ProfileForm } from "@/modules/settings/components/profile-form";

export const metadata: Metadata = { title: "Settings | Convene" };

export default async function SettingsPage() {
  const organization = await getCurrentOrganization();
  if (!organization) redirect(AUTH_ROUTES.login);

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Settings" description="Manage your organization's profile and account security." />
      <div className="space-y-6">
        <SectionCard title="Organization profile" description="Shown to people who visit your event pages.">
          <ProfileForm defaults={{ name: organization.name, email: organization.email, phone: organization.phone, description: organization.description ?? "", logoUrl: organization.logoUrl }} />
        </SectionCard>
        <SectionCard title="Password" description="Use a strong password you do not use anywhere else.">
          <PasswordForm />
        </SectionCard>
      </div>
    </div>
  );
}
