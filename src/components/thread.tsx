import { getI18n } from "@/i18n/server";

type Msg = { id: string; body: string; createdAt: Date; senderId: string; sender: { name: string } };

export async function Thread({ messages, meId }: { messages: Msg[]; meId: string }) {
  const { t, f } = await getI18n();
  return (
    <ol className="space-y-3">
      {messages.map((m) => {
        const mine = m.senderId === meId;
        return (
          <li key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-md border px-4 py-3 text-sm ${mine ? "border-ink-900 bg-ink-900 text-white" : "border-ink-200 bg-white"}`}>
              <p className={`mb-1 text-xs ${mine ? "text-ink-300" : "text-ink-500"}`} title={f.date(m.createdAt)}>
                {mine ? t("conv.you") : m.sender.name} · {f.ago(m.createdAt)}
              </p>
              <p dir="auto" className="whitespace-pre-line leading-relaxed">{m.body}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
