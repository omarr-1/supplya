import "server-only";
import { db } from "./db";

export async function audit(actorId: string | null, action: string, entity: string, entityId: string, detail?: string) {
  try {
    await db.auditLog.create({ data: { actorId, action, entity, entityId, detail } });
  } catch (e) {
    console.error("audit failed", e);
  }
}
