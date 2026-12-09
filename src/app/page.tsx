import { redirect } from "next/navigation";

import { AUTH_ROUTES } from "@/lib/auth/constants";
import { getCurrentOrganization } from "@/lib/auth/session";

export default async function HomePage() {
  const organization = await getCurrentOrganization();
  redirect(organization ? AUTH_ROUTES.afterLogin : AUTH_ROUTES.login);
}
