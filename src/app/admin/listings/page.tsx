import Link from "next/link";
import { db } from "@/lib/db";
import { first } from "@/lib/queries";
import { formatDate, formatMoq, formatPrice, parseSpecs } from "@/lib/format";
import { PageHeader, Pagination, ProductImage, StatusBadge } from "@/components/ui";
import { SubmitButton } from "@/components/form";
import { moderateListingAction, toggleListingFeaturedAction } from "@/app/actions/admin";

export const metadata = { title: "Listings — Admin" };
const PER = 20;

export default async function AdminListings({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const status = first(sp.status) ?? "PENDING";
  const page = Math.max(1, Number(first(sp.page)) || 1);
  const where = status === "ALL" ? {} : { status };
  const [total, rows] = await Promise.all([
    db.listing.count({ where }),
    db.listing.findMany({
      where, orderBy: { updatedAt: "desc" }, skip: (page - 1) * PER, take: PER,
      include: { supplier: { select: { name: true, id: true, status: true } }, category: true, images: { take: 3, orderBy: { sortOrder: "asc" } } },
    }),
  ]);
  const back = `/admin/listings?status=${status}${page > 1 ? `&page=${page}` : ""}`;
  return (
    <>
      <PageHeader eyebrow="Admin" title="Listing moderation" description="Only approved listings from approved suppliers are public." />
      <nav className="mb-4 flex flex-wrap gap-1">
        {["PENDING", "APPROVED", "REJECTED", "DRAFT", "ALL"].map((s) => (
          <Link key={s} href={`/admin/listings?status=${s}`} className={`btn-sm btn ${status === s ? "bg-ink-900 text-white" : "border border-ink-200 bg-white"}`}>{s.toLowerCase()}</Link>
        ))}
      </nav>
      {rows.length === 0 ? (
        <p className="card hatch p-10 text-center text-sm text-ink-500">Nothing here.</p>
      ) : (
        <ul className="space-y-4">
          {rows.map((l) => {
            const specs = parseSpecs(l.specs);
            return (
              <li key={l.id} className="card p-5">
                <div className="flex flex-col gap-5 md:flex-row">
                  <div className="flex shrink-0 gap-2">
                    {(l.images.length ? l.images : [null]).map((img, i) => (
                      <div key={img?.id ?? i} className="h-20 w-24 overflow-hidden rounded-[4px] border border-ink-200"><ProductImage url={img?.url} icon={l.category.icon} alt="" /></div>
                    ))}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold">{l.title}</h2>
                      <StatusBadge status={l.status} />
                      {l.featured && <span className="tag bg-signal-50 text-signal-700">featured</span>}
                    </div>
                    <p className="mt-1 text-xs text-ink-500">
                      <Link href={`/admin/suppliers/${l.supplier.id}`} className="hover:underline">{l.supplier.name}</Link> ({l.supplier.status.toLowerCase()}) · {l.category.name} · {l.type.toLowerCase()} · updated {formatDate(l.updatedAt)}
                    </p>
                    <p className="mt-2 line-clamp-3 text-sm text-ink-700">{l.description}</p>
                    <p className="mt-2 font-mono text-xs text-ink-600">{formatPrice(l)} · MOQ {formatMoq(l.moq, l.moqUnit)}{specs.length ? ` · ${specs.length} specs` : ""}</p>
                    {l.moderationNote && <p className="mt-1 text-xs text-red-700">Note: {l.moderationNote}</p>}
                  </div>
                  <div className="flex shrink-0 flex-col gap-2 md:w-60">
                    <form action={moderateListingAction} className="space-y-2">
                      <input type="hidden" name="listingId" value={l.id} />
                      <input type="hidden" name="back" value={back} />
                      <input name="note" className="input" placeholder="Rejection reason" maxLength={300} aria-label="Rejection reason" />
                      <div className="flex gap-2">
                        {l.status !== "APPROVED" && <SubmitButton className="btn-primary btn-sm flex-1" name="decision" value="APPROVED">Approve</SubmitButton>}
                        {l.status !== "REJECTED" && <SubmitButton className="btn-danger btn-sm flex-1" name="decision" value="REJECTED">Reject</SubmitButton>}
                      </div>
                    </form>
                    {l.status === "APPROVED" && (
                      <form action={toggleListingFeaturedAction}>
                        <input type="hidden" name="listingId" value={l.id} />
                        <input type="hidden" name="back" value={back} />
                        <SubmitButton className="btn-outline btn-sm w-full">{l.featured ? "Unfeature" : "Feature on profile"}</SubmitButton>
                      </form>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Pagination page={page} totalPages={Math.max(1, Math.ceil(total / PER))} makeHref={(p) => `/admin/listings?status=${status}&page=${p}`} />
    </>
  );
}
