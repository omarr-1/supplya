import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { readUpload } from "@/lib/uploads";

// RFQ attachments are private: only the buyer, recipient suppliers and admins may download them.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });
  const att = await db.rfqAttachment.findUnique({ where: { id }, include: { rfq: { select: { buyerId: true, id: true } } } });
  if (!att) return new NextResponse("Not found", { status: 404 });
  let allowed = user.role === "ADMIN" || att.rfq.buyerId === user.id;
  if (!allowed && user.role === "SUPPLIER" && user.supplier) {
    allowed = !!(await db.rfqRecipient.findUnique({ where: { rfqId_supplierId: { rfqId: att.rfq.id, supplierId: user.supplier.id } } }));
  }
  if (!allowed) return new NextResponse("Forbidden", { status: 403 });
  try {
    const buf = await readUpload(att.url);
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "Content-Type": att.mimeType,
        "Content-Disposition": `attachment; filename="${att.filename.replace(/[^\w.\- ]/g, "_")}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("File missing", { status: 404 });
  }
}
