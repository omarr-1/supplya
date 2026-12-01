import { formatDate, timeAgo } from "@/lib/format";

type Msg = { id: string; body: string; createdAt: Date; senderId: string; sender: { name: string } };

export function Thread({ messages, meId }: { messages: Msg[]; meId: string }) {
  return (
    <ol className="space-y-3">
      {messages.map((m) => {
        const mine = m.senderId === meId;
        return (
          <li key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-md border px-4 py-3 text-sm ${mine ? "border-ink-900 bg-ink-900 text-white" : "border-ink-200 bg-white"}`}>
              <p className={`mb-1 text-xs ${mine ? "text-ink-300" : "text-ink-500"}`} title={formatDate(m.createdAt)}>
                {mine ? "You" : m.sender.name} · {timeAgo(m.createdAt)}
              </p>
              <p className="whitespace-pre-line leading-relaxed">{m.body}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
