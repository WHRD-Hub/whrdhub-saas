import { WifiOff } from "lucide-react";
import { getMessages } from "@/lib/i18n/server";
import { pagesMessages } from "@/lib/i18n/messages/pages";

export const metadata = {
  title: "Offline | WHRD Hub",
};

export default async function OfflinePage() {
  const { offline: m } = await getMessages(pagesMessages);
  return (
    <main className="min-h-screen bg-paper flex items-center justify-center px-5">
      <div className="max-w-md text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-purple/10 text-purple flex items-center justify-center mx-auto">
          <WifiOff className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-black text-purple">{m.title}</h1>
        <p className="text-sm text-muted leading-relaxed">{m.text}</p>
        <p className="text-xs text-muted">
          {m.check}
        </p>
      </div>
    </main>
  );
}
