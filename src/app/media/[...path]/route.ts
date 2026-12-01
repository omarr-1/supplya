import { NextResponse } from "next/server";
import { MIME_BY_EXT, readUpload } from "@/lib/uploads";

// Serves public uploads (logos, covers, listing and gallery images) from UPLOAD_DIR/public.
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  if (!path?.length || path.some((p) => p.includes("..") || p.includes("\\"))) return new NextResponse("Not found", { status: 404 });
  const ext = (path[path.length - 1].split(".").pop() || "").toLowerCase();
  const mime = MIME_BY_EXT[ext];
  if (!mime || !mime.startsWith("image/")) return new NextResponse("Not found", { status: 404 });
  try {
    const buf = await readUpload(`public/${path.join("/")}`);
    return new NextResponse(new Uint8Array(buf), {
      headers: { "Content-Type": mime, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
