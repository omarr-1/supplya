import Link from "next/link";
import { Notice } from "./ui";
import { getI18n } from "@/i18n/server";

/** Review-status banner for supplier and expert dashboards. */
export async function SupplierStatusNotice({ status, note, kind = "supplier" }: { status: string; note: string | null; slug?: string; kind?: "supplier" | "expert" }) {
  if (status === "APPROVED") return null;
  const { t } = await getI18n();
  const profileHref = kind === "expert" ? "/expert/profile" : "/supplier/profile";
  if (status === "PENDING")
    return (
      <Notice tone="warn">
        <strong>{t(kind === "expert" ? "xs.pendingT" : "sn.pendingT")}</strong> {t(kind === "expert" ? "xs.pendingB" : "sn.pendingB")}
      </Notice>
    );
  if (status === "REJECTED")
    return (
      <Notice tone="error">
        <strong>{t(kind === "expert" ? "xs.rejectedT" : "sn.rejectedT")}</strong> {note ? `${t("sn.reason", { n: note })} ` : ""}
        <Link href={profileHref} className="underline">{t(kind === "expert" ? "xs.rejectedB" : "sn.rejectedB")}</Link>
      </Notice>
    );
  return (
    <Notice tone="error">
      <strong>{t(kind === "expert" ? "xs.suspendedT" : "sn.suspendedT")}</strong> {t("sn.suspendedB")}{note ? ` (${note})` : ""}
    </Notice>
  );
}
