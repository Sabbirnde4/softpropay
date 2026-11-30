import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Bot, ExternalLink, LoaderCircle, MessageCircle, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { askGuideAssistant } from "@/lib/guideAssistant.functions";
import { getGuideHandoff } from "@/lib/guideAssistant";
import type { GuideReply } from "@/lib/guideAssistant";

type Message = { role: "user" | "assistant"; content: string; reply?: GuideReply };
const suggestions = ["What is the lowest-priced available subscription?", "How do I pay with bKash?", "I want to buy ChatGPT. What packages are available?"];

export function PricingGuideAssistant() {
  const ask = useServerFn(askGuideAssistant);
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [lastQuestion, setLastQuestion] = useState("");
  const transcript = useRef<HTMLDivElement>(null);
  const inFlight = useRef(false);
  const latestReply = [...messages].reverse().find((message) => message.reply)?.reply;
  const latestUser = [...messages].reverse().find((message) => message.role === "user");
  const handoff = messages.at(-1)?.role === "assistant" && latestUser?.content === lastQuestion && latestReply
    ? latestReply.handoff
    : getGuideHandoff(lastQuestion || question || "I would like help choosing a subscription package.");

  useEffect(() => {
    if (transcript.current) transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [messages, pending, error]);

  async function submit(value: string) {
    const text = value.trim();
    if (!text || text.length > 800 || inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setError("");
    setLastQuestion(text);
    const history = messages.slice(-8).map(({ role, content }) => ({ role, content }));
    const next: Message[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    try {
      const result = await ask({ data: { question: text, history } });
      if (!result.ok) {
        setError(result.error);
        setQuestion(text);
        setMessages(messages);
        return;
      }
      setMessages([...next, { role: "assistant", content: result.reply.answer, reply: result.reply }]);
      setQuestion("");
    } catch {
      setError("Your answer could not be loaded. Please try again or contact the store.");
      setQuestion(text);
      setMessages(messages);
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <section aria-labelledby="guide-helper-heading" className="mt-10 border-y border-border py-7">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-primary"><Bot className="h-4 w-4" /> SoftProPay · AI assistant</div>
          <h2 id="guide-helper-heading" className="text-xl font-bold sm:text-2xl">Ask about subscriptions & payment</h2>
        </div>
        {messages.length > 0 && <Button variant="ghost" size="icon" title="Clear conversation" aria-label="Clear conversation" disabled={pending} onClick={() => { setMessages([]); setQuestion(""); setLastQuestion(""); setError(""); }}><Trash2 /></Button>}
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_250px]">
        <div className="min-w-0">
          <div ref={transcript} role="log" aria-label="Pricing helper conversation" aria-live="polite" aria-busy={pending} className="max-h-[460px] min-h-[150px] space-y-5 overflow-y-auto overscroll-contain rounded-lg bg-muted/40 p-4 sm:p-5">
            {messages.length === 0 && <div className="flex items-start gap-3"><Bot className="mt-0.5 h-5 w-5 shrink-0 text-primary" /><p className="text-sm leading-relaxed">What would you like to know about a subscription or payment?</p></div>}
            {messages.map((message, index) => <div key={index} className={message.role === "user" ? "ml-auto max-w-[90%] rounded-lg bg-primary px-4 py-3 text-primary-foreground" : "max-w-full"}>
              <p className="mb-1 text-xs font-semibold">{message.role === "user" ? "You" : "SoftProPay assistant"}</p>
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.content}</p>
              {message.reply && <>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                  {message.reply.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-w-0 items-center gap-1 text-xs font-medium text-primary underline underline-offset-4"><span className="break-words">{source.title}</span><ExternalLink className="h-3 w-3 shrink-0" /></a>)}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">Store details checked {new Date(message.reply.checkedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
              </>}
            </div>)}
            {pending && <div role="status" className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="h-4 w-4 motion-safe:animate-spin" /> Checking current store information…</div>}
          </div>

          {messages.length === 0 && <div className="mt-3 flex flex-wrap gap-2">{suggestions.map((suggestion) => <Button key={suggestion} variant="outline" size="sm" className="h-auto min-h-11 max-w-full whitespace-normal py-2 text-left" disabled={pending} onClick={() => { setQuestion(suggestion); void submit(suggestion); }}>{suggestion}</Button>)}</div>}
          {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
          <form className="mt-4" onSubmit={(event) => { event.preventDefault(); void submit(question); }}>
            <label htmlFor="guide-question" className="mb-2 block text-sm font-medium">Your question</label>
            <div className="flex items-end gap-2">
              <Textarea id="guide-question" value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={800} rows={2} disabled={pending} placeholder="Ask about a package, price or Send Money payment…" className="min-h-20 flex-1 resize-none" aria-describedby="guide-privacy" />
              <Button type="submit" size="icon" title="Send question" aria-label="Send question" disabled={pending || !question.trim()}>{pending ? <LoaderCircle className="motion-safe:animate-spin" /> : <Send />}</Button>
            </div>
            <div className="mt-2 flex items-start justify-between gap-3 text-xs text-muted-foreground"><p id="guide-privacy">Don’t share PINs, OTPs, passwords or payment proof here.</p><span className="shrink-0 tabular-nums">{question.length}/800</span></div>
          </form>
        </div>

        <aside className="border-t border-border pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <h3 className="text-base font-semibold">{latestReply?.purchase ? "Continue your purchase enquiry" : "Talk to the store"}</h3>
          <div className="mt-4 grid gap-2">
            <Button asChild variant="whatsapp"><a href={handoff.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle /> WhatsApp enquiry</a></Button>
            <Button asChild variant="telegram"><a href={handoff.telegram} target="_blank" rel="noopener noreferrer"><Send /> Telegram enquiry</a></Button>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Nothing has been ordered or paid for. Confirm the selected package and payment instructions with the store.</p>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">AI answers may be incomplete. Product prices and availability can change; check the linked store details before paying.</p>
        </aside>
      </div>
    </section>
  );
}