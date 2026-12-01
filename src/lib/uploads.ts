import "server-only";
import { randomBytes } from "crypto";
import { mkdir, writeFile, readFile, unlink } from "fs/promises";
import path from "path";

export const UPLOAD_ROOT = path.resolve(process.cwd(), process.env.UPLOAD_DIR || "./uploads");
const MAX_BYTES = Math.max(1, Number(process.env.MAX_UPLOAD_MB || 5)) * 1024 * 1024;

type Kind = { ext: string; mime: string };

/** Detect type from magic bytes (never trust the browser-supplied MIME type or filename). */
function sniff(buf: Buffer): Kind | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: "png", mime: "image/png" };
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return { ext: "webp", mime: "image/webp" };
  if (buf.subarray(0, 5).toString("ascii") === "%PDF-") return { ext: "pdf", mime: "application/pdf" };
  if (buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04) return { ext: "zip", mime: "application/zip" };
  return null;
}

const OFFICE: Record<string, string> = {
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

export class UploadError extends Error {}

export function isFile(v: FormDataEntryValue | null): v is File {
  return !!v && typeof v === "object" && "arrayBuffer" in v && (v as File).size > 0;
}

async function persist(folder: string, file: File, allow: "image" | "document") {
  if (file.size > MAX_BYTES) throw new UploadError(`"${file.name}" is larger than ${process.env.MAX_UPLOAD_MB || 5} MB`);
  const buf = Buffer.from(await file.arrayBuffer());
  let kind = sniff(buf);
  if (!kind) throw new UploadError(`"${file.name}" is not a supported file type`);
  if (allow === "image" && !kind.mime.startsWith("image/")) throw new UploadError(`"${file.name}" must be a JPG, PNG or WebP image`);
  if (kind.ext === "zip") {
    // Office documents are zip containers; keep the office extension when the name claims one.
    const claimed = (file.name.split(".").pop() || "").toLowerCase();
    kind = OFFICE[claimed] ? { ext: claimed, mime: OFFICE[claimed] } : kind;
  }
  const name = `${Date.now().toString(36)}-${randomBytes(8).toString("hex")}.${kind.ext}`;
  const dir = path.join(UPLOAD_ROOT, folder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), buf);
  return { name, mime: kind.mime, size: buf.length };
}

/** Public image (logos, covers, listing photos). Returned URL is served by /media/[...path]. */
export async function saveImage(folder: "logos" | "covers" | "listings" | "gallery", file: File) {
  const saved = await persist(`public/${folder}`, file, "image");
  return `/media/${folder}/${saved.name}`;
}

/** Private RFQ attachment. Served only through an authorization-checked route. */
export async function savePrivateFile(file: File) {
  const saved = await persist("private/rfq", file, "document");
  return { storageKey: `private/rfq/${saved.name}`, mimeType: saved.mime, size: saved.size, filename: file.name.slice(0, 120) };
}

export function resolveSafe(relative: string) {
  const full = path.resolve(UPLOAD_ROOT, relative);
  if (!full.startsWith(UPLOAD_ROOT + path.sep)) throw new UploadError("Invalid path");
  return full;
}

export async function readUpload(relative: string) {
  return readFile(resolveSafe(relative));
}

export async function deletePublicImage(url: string | null | undefined) {
  if (!url || !url.startsWith("/media/")) return;
  try {
    await unlink(resolveSafe(`public/${url.slice("/media/".length)}`));
  } catch {
    /* already gone */
  }
}

export const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg", png: "image/png", webp: "image/webp", svg: "image/svg+xml", pdf: "application/pdf", zip: "application/zip", ...OFFICE,
};
