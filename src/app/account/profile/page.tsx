import { requireRole } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { AccountForm } from "@/components/account-form";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("acc.detailsTitle") };
}

export default async function AccountProfile() {
  const user = await requireRole("BUYER", "/account/profile");
  const { t } = await getI18n();
  return (
    <>
      <PageHeader eyebrow={t("acc.details")} title={t("acc.detailsTitle")} description={t("acc.signedInAs", { n: user.email })} />
      <AccountForm defaults={{ name: user.name, phone: user.phone ?? "", company: user.company ?? "" }} />
    </>
  );
}
