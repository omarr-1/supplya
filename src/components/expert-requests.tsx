import Link from "next/link";
import type { Expert, ExpertMessage, ExpertRequest, User } from "@prisma/client";
import { getI18n } from "@/i18n/server";
import { EmptyState, Notice, PageHeader, StatusBadge, SupplierLogo } from "./ui";
import { Thread } from "./thread";
import { ExpertMessageForm } from "./expert-forms";
import { ConfirmButton, SubmitButton } from "./form";
import { Icon } from "./icons";
import { cancelExpertRequestAction, expertRespondAction } from "@/app/actions/experts";

type ListItem = ExpertRequest & { expert: Pick<Expert, "name" | "slug" | "avatarUrl"> | null; requester?: Pick<User, "name"> };

/** Requests as a table: used by requesters (buyers/suppliers) and by experts. */
export async function ExpertRequestList({ items, basePath, viewer }: { items: ListItem[]; basePath: string; viewer: "requester" | "expert" }) {
  const i = await getI18n();
  const { t, f } = i;
  return (
    <div className="card overflow-x-auto">
      <table className="table-base">
        <thead><tr><th>{t("th.request")}</th><th>{t("th.area")}</th><th>{viewer === "expert" ? t("th.requester") : t("th.expert")}</th><th>{t("th.status")}</th><th>{t("th.updated")}</th></tr></thead>
        <tbody>
          {items.map((r) => {
            const unread = viewer === "expert" ? r.expertUnread : r.requesterUnread;
            return (
              <tr key={r.id}>
                <td>
                  <Link href={`${basePath}/${r.id}`} className={`hover:underline ${unread ? "font-semibold" : "font-medium"}`} dir="auto">{r.title}</Link>
                  {unread && <span className="tag ms-2 bg-accent text-white">{t("c.new")}</span>}
                  <p className="font-mono text-[11px] text-ink-500" dir="ltr">{r.reference}</p>
                </td>
                <td className="text-ink-600">{i.area(r.area)}</td>
                <td>
                  {viewer === "expert" ? (
                    <span>{r.businessName}<span className="block text-xs text-ink-500">{r.routedAt ? t("xd.assigned") : t("xd.direct")}</span></span>
                  ) : r.expert ? (
                    <Link href={`/experts/${r.expert.slug}`} className="link">{r.expert.name}</Link>
                  ) : (
                    <span className="text-ink-500">{t("erq.awaiting")}</span>
                  )}
                </td>
                <td><StatusBadge status={r.status} /></td>
                <td className="whitespace-nowrap text-ink-500">{f.ago(r.updatedAt)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export async function ExpertRequestsIndex({ items, basePath }: { items: ListItem[]; basePath: string }) {
  const { t } = await getI18n();
  return (
    <>
      <PageHeader
        eyebrow={t("erq.title")}
        title={t("erq.title")}
        description={t("erq.lede")}
        actions={
          <>
            <Link href="/experts" className="btn-outline">{t("erq.findExpert")}</Link>
            <Link href="/experts/request" className="btn-primary"><Icon name="plus" size={16} /> {t("erq.newRequest")}</Link>
          </>
        }
      />
      {items.length === 0 ? (
        <EmptyState title={t("erq.emptyT")} body={t("erq.emptyB")} action={<Link href="/experts" className="btn-dark btn-sm">{t("home.exp.cta")}</Link>} />
      ) : (
        <ExpertRequestList items={items} basePath={basePath} viewer="requester" />
      )}
    </>
  );
}

type DetailReq = ExpertRequest & {
  expert: (Pick<Expert, "id" | "name" | "slug" | "avatarUrl" | "headline" | "headlineAr" | "email" | "phone"> ) | null;
  requester: Pick<User, "id" | "name" | "email">;
  messages: (ExpertMessage & { sender: { name: string } })[];
};

/** One request, as seen by its requester, the assigned expert or an admin. */
export async function ExpertRequestDetail({ req, viewer, userId, sent }: { req: DetailReq; viewer: "requester" | "expert" | "admin"; userId: string; sent?: boolean }) {
  const i = await getI18n();
  const { t, f, L } = i;
  const open = req.status === "NEW" || req.status === "ACCEPTED";
  const statusLine =
    req.status === "NEW" ? (!req.expert ? t("erd.awaiting") : viewer === "expert" ? t("erd.stNewExpert") : t("erd.stNew"))
    : req.status === "ACCEPTED" ? t("erd.stAccepted")
    : req.status === "DECLINED" ? t("erd.stDeclined")
    : req.status === "COMPLETED" ? t("erd.stCompleted")
    : t("erd.stCancelled");
  return (
    <>
      <PageHeader
        eyebrow={t("erd.eyebrow", { n: req.reference })}
        title={req.title}
        description={<>{t("erd.created", { date: f.date(req.createdAt) })} · {i.area(req.area)}</>}
        actions={<StatusBadge status={req.status} />}
      />
      {sent && <div className="mb-4"><Notice tone="ok">{t("erd.sent")} {!req.expert && t("er.routedNote")}</Notice></div>}
      <div className="mb-6"><Notice tone={req.status === "DECLINED" || req.status === "CANCELLED" ? "error" : req.status === "COMPLETED" ? "ok" : "info"}>{statusLine}</Notice></div>
      {req.declineNote && (viewer !== "expert" || !req.expert) && <div className="-mt-3 mb-6"><Notice tone="warn">{viewer === "admin" ? t("ad.erDeclinedNote", { n: req.declineNote }) : t("erd.declineNote", { n: req.declineNote })}</Notice></div>}

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-8">
          <section className="card p-5">
            <h2 className="eyebrow mb-2">{t("erd.brief")}</h2>
            <p dir="auto" className="whitespace-pre-line text-sm leading-relaxed">{req.description}</p>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-ink-100 pt-4 text-sm sm:grid-cols-4">
              <div><dt className="text-xs text-ink-500">{t("erd.business")}</dt><dd className="mt-0.5 font-medium" dir="auto">{req.businessName}</dd></div>
              <div><dt className="text-xs text-ink-500">{t("erd.size")}</dt><dd className="mt-0.5 font-medium" dir="ltr">{req.companySize ?? "—"}</dd></div>
              <div><dt className="text-xs text-ink-500">{t("erd.urgency")}</dt><dd className="mt-0.5 font-medium">{i.tk(`urg.${req.urgency}`)}</dd></div>
              <div><dt className="text-xs text-ink-500">{t("erd.language")}</dt><dd className="mt-0.5 font-medium">{t(req.preferredLanguage === "ar" ? "lang.ar" : "lang.en")}</dd></div>
              {req.budget && <div className="col-span-2"><dt className="text-xs text-ink-500">{t("erd.budget")}</dt><dd className="mt-0.5 font-medium" dir="auto">{req.budget}</dd></div>}
              <div className="col-span-2"><dt className="text-xs text-ink-500">{t("erd.requesterType")}</dt><dd className="mt-0.5 font-medium">{i.role(req.requesterType)}</dd></div>
            </dl>
          </section>

          <section>
            <h2 className="mb-3 font-semibold">{t("erd.messages")}</h2>
            {req.messages.length === 0 ? <p className="text-sm text-ink-500">{t("erd.noMessages")}</p> : <Thread messages={req.messages} meId={userId} />}
            {viewer !== "admin" && (
              <div className="card mt-4 p-5">
                {req.status === "ACCEPTED" ? <ExpertMessageForm requestId={req.id} /> : <p className="text-sm text-ink-500">{req.status === "NEW" ? t("erd.msgWaiting") : t("erd.msgClosed")}</p>}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <p className="eyebrow mb-3">{t("erd.assignedTo")}</p>
            {req.expert ? (
              <div className="flex items-center gap-3">
                <SupplierLogo name={req.expert.name} url={req.expert.avatarUrl} size={44} className="rounded-full" />
                <div className="min-w-0">
                  <Link href={`/experts/${req.expert.slug}`} className="font-semibold hover:underline">{req.expert.name}</Link>
                  <p className="line-clamp-2 text-xs text-ink-500">{L(req.expert, "headline")}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-ink-500">{t("erq.awaiting")}</p>
            )}
            {req.expert && viewer === "requester" && req.status === "ACCEPTED" && (
              <ul className="mt-4 space-y-1 border-t border-ink-100 pt-3 text-sm">
                {req.expert.email && <li><a className="link break-all" href={`mailto:${req.expert.email}`}>{req.expert.email}</a></li>}
                {req.expert.phone && <li><a className="link" dir="ltr" href={`tel:${req.expert.phone.replace(/\s/g, "")}`}>{req.expert.phone}</a></li>}
              </ul>
            )}
          </div>

          {viewer !== "requester" && (
            <div className="card p-5">
              <p className="eyebrow mb-3">{t("erd.contact")}</p>
              <ul className="space-y-1 text-sm">
                <li>{req.contactName}</li>
                <li><a className="link break-all" href={`mailto:${req.contactEmail}`}>{req.contactEmail}</a></li>
                <li><a className="link" dir="ltr" href={`tel:${req.contactPhone.replace(/\s/g, "")}`}>{req.contactPhone}</a></li>
              </ul>
            </div>
          )}

          {viewer === "expert" && req.status === "NEW" && (
            <div className="card space-y-3 p-5">
              <form action={expertRespondAction}>
                <input type="hidden" name="requestId" value={req.id} />
                <input type="hidden" name="op" value="accept" />
                <SubmitButton className="btn-primary w-full">{t("erd.accept")}</SubmitButton>
              </form>
              <form action={expertRespondAction} className="space-y-2 border-t border-ink-100 pt-3">
                <input type="hidden" name="requestId" value={req.id} />
                <input type="hidden" name="op" value="decline" />
                <label htmlFor="decline-note" className="label">{t("erd.declineReason")}</label>
                <input id="decline-note" name="note" className="input" maxLength={300} />
                <SubmitButton className="btn-danger w-full">{t("erd.decline")}</SubmitButton>
              </form>
            </div>
          )}
          {viewer === "expert" && req.status === "ACCEPTED" && (
            <form action={expertRespondAction} className="card p-5">
              <input type="hidden" name="requestId" value={req.id} />
              <input type="hidden" name="op" value="complete" />
              <ConfirmButton className="btn-dark w-full" message={t("erd.completeConfirm")}>{t("erd.complete")}</ConfirmButton>
            </form>
          )}
          {viewer === "requester" && open && (
            <form action={cancelExpertRequestAction} className="card p-5">
              <input type="hidden" name="requestId" value={req.id} />
              <ConfirmButton className="btn-danger w-full" message={t("erd.cancelConfirm")}>{t("erd.cancel")}</ConfirmButton>
            </form>
          )}
          {viewer === "requester" && req.status === "DECLINED" && (
            <Link href="/experts/request" className="btn-outline w-full">{t("erd.tryGeneral")}</Link>
          )}
        </aside>
      </div>
    </>
  );
}

export const expertRequestDetailInclude = {
  expert: { select: { id: true, name: true, slug: true, avatarUrl: true, headline: true, headlineAr: true, email: true, phone: true } },
  requester: { select: { id: true, name: true, email: true } },
  messages: { orderBy: { createdAt: "asc" as const }, include: { sender: { select: { name: true } } } },
};
