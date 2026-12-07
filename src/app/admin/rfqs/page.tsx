import { db } from "@/lib/db";
import { first } from "@/lib/queries";
import { PageHeader, Pagination, StatusBadge } from "@/components/ui";
import { ConfirmButton } from "@/components/form";
import { adminRemoveRfqAction } from "@/app/actions/rfq";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("ad.rfqTitle") };
}
const PER = 25;

export default async function AdminRfqs({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { t, f, L } = await getI18n();
  const page = Math.max(1, Number(first(sp.page)) || 1);
  const [total, rows] = await Promise.all([
    db.rfq.count(),
    db.rfq.findMany({
      orderBy: { createdAt: "desc" }, skip: (page - 1) * PER, take: PER,
      include: { buyer: { select: { name: true, email: true } }, category: true, targetSupplier: { select: { name: true, nameAr: true } }, _count: { select: { recipients: true, responses: true, attachments: true } } },
    }),
  ]);
  return (
    <>
      <PageHeader eyebrow={t("ad.title")} title={t("ad.rfqTitle")} description={t("ad.rfqLede")} />
      <div className="card overflow-x-auto">
        <table className="table-base">
          <thead><tr><th>{t("th.rfq")}</th><th>{t("th.buyer")}</th><th>{t("th.qty")}</th><th>{t("th.recipients")}</th><th>{t("th.quotes")}</th><th>{t("th.status")}</th><th>{t("th.posted")}</th><th /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <p className="font-medium" dir="auto">{r.title}</p>
                  <p className="font-mono text-[11px] text-ink-500">{r.reference} · {L(r.category, "name")}{r.targetSupplier ? ` · ${t("ad.directTo", { n: L(r.targetSupplier, "name") })}` : ""}{r._count.attachments ? ` · ${t("ad.files", { n: r._count.attachments })}` : ""}</p>
                </td>
                <td><p>{r.buyer.name}</p><p className="text-xs text-ink-500">{r.buyer.email}</p></td>
                <td className="whitespace-nowrap font-mono text-xs">{f.num(r.quantity)} {f.unit(r.unit)}</td>
                <td className="font-mono">{r._count.recipients}</td>
                <td className="font-mono">{r._count.responses}</td>
                <td><StatusBadge status={r.status} /></td>
                <td className="whitespace-nowrap text-ink-500">{f.date(r.createdAt)}</td>
                <td>
                  <form action={adminRemoveRfqAction}>
                    <input type="hidden" name="rfqId" value={r.id} />
                    <ConfirmButton message={r.status === "REMOVED" ? t("ad.restoreConfirm") : t("ad.removeConfirm")} className={r.status === "REMOVED" ? "btn-outline btn-sm" : "btn-danger btn-sm"}>
                      {r.status === "REMOVED" ? t("ad.restore") : t("ad.removeRfq")}
                    </ConfirmButton>
                  </form>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={8} className="py-10 text-center text-ink-500">{t("ad.noRfqs")}</td></tr>}
          </tbody>
        </table>
      </div>
      <Pagination page={page} totalPages={Math.max(1, Math.ceil(total / PER))} makeHref={(p) => `/admin/rfqs?page=${p}`} />
    </>
  );
}
