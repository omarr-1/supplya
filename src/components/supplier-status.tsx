import Link from "next/link";
import { Notice } from "./ui";

export function SupplierStatusNotice({ status, note, slug }: { status: string; note: string | null; slug: string }) {
  if (status === "APPROVED")
    return null;
  if (status === "PENDING")
    return (
      <Notice tone="warn">
        <strong>Your profile is under review.</strong> It becomes public once the Supplya team approves it, usually within two business days. Complete your profile and add listings in the meantime.
      </Notice>
    );
  if (status === "REJECTED")
    return (
      <Notice tone="error">
        <strong>Your profile was not approved.</strong> {note ? `Reason: ${note}. ` : ""}Update your <Link href="/supplier/profile" className="underline">profile</Link> and save to resubmit it for review.
      </Notice>
    );
  return (
    <Notice tone="error">
      <strong>Your profile is suspended</strong> and hidden from buyers{note ? ` (${note})` : ""}. Contact Supplya support. Public URL: /suppliers/{slug}
    </Notice>
  );
}
