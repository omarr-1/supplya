import { requireRole } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { AccountForm } from "@/components/account-form";

export const metadata = { title: "Account details" };

export default async function AccountProfile() {
  const user = await requireRole("BUYER", "/account/profile");
  return (
    <>
      <PageHeader eyebrow="Account" title="Account details" description={`Signed in as ${user.email}`} />
      <AccountForm defaults={{ name: user.name, phone: user.phone ?? "", company: user.company ?? "" }} />
    </>
  );
}
