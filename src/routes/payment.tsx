import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { paymentMethods } from "@/data/paymentMethods";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CopyButton } from "@/components/shared/CopyButton";
import { formatCurrency } from "@/lib/formatCurrency";
import { buildPaymentProofMessage, whatsappLink, telegramLink } from "@/lib/generateOrderMessage";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { AlertTriangle, ShieldAlert, Upload } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useCart } from "@/store/cart";

const search = z.object({ ref: z.string().optional(), amount: z.coerce.number().optional() });

const proofSchema = z.object({
  paymentMethod: z.string().min(1),
  transactionId: z.string().min(4, "Enter the Transaction ID"),
  senderNumber: z.string().min(6, "Enter the sender number"),
});
type ProofData = z.infer<typeof proofSchema>;

export const Route = createFileRoute("/payment")({
  validateSearch: (s) => search.parse(s),
  head: () => ({ meta: [{ title: "Send Money Payment — DigitalStore BD" }, { name: "description", content: "Complete manual Send Money payment and submit your transaction details." }] }),
  component: PaymentPage,
});

function PaymentPage() {
  const { ref, amount } = Route.useSearch();
  const orderRef = ref ?? "DGS-00000";
  const total = amount ?? 0;
  const [method, setMethod] = useState(paymentMethods[0].id);
  const navigate = useNavigate();
  const clear = useCart((s) => s.clear);

  const form = useForm<ProofData>({
    resolver: zodResolver(proofSchema),
    defaultValues: { paymentMethod: paymentMethods[0].name },
  });

  const active = paymentMethods.find((m) => m.id === method) ?? paymentMethods[0];

  const submit = (data: ProofData, channel: "whatsapp" | "telegram") => {
    const msg = buildPaymentProofMessage({
      orderReference: orderRef,
      paymentMethod: data.paymentMethod,
      amount: total,
      transactionId: data.transactionId,
      senderNumber: data.senderNumber,
    });
    const url = channel === "whatsapp" ? whatsappLink(msg) : telegramLink(msg);
    if (typeof window !== "undefined") window.open(url, "_blank");
    clear();
    navigate({ to: "/order-success", search: { ref: orderRef, amount: total, channel } });
  };

  return (
    <div className="min-h-screen bg-[#FDF2F8] py-6 sm:py-10">
      <div className="mx-auto w-full max-w-[420px] px-4 lg:max-w-5xl lg:px-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Receipt column */}
          <div className="overflow-hidden rounded-[2rem] border border-white/60 bg-white shadow-[0_20px_50px_rgba(226,19,110,0.08)]">
            {/* Receipt header */}
            <div className="px-6 pt-8 pb-6 text-center">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#111827]/60" style={{ fontFamily: "Sora, sans-serif" }}>
                Payment Summary
              </p>
              <h1 className="mb-1 text-4xl font-bold tracking-tight text-[#111827]" style={{ fontFamily: "Sora, sans-serif" }}>
                {formatCurrency(total)}
              </h1>
              <p className="text-sm font-medium tracking-wide text-neutral-500" style={{ fontFamily: "Manrope, sans-serif" }}>
                Order ID: <span className="font-mono text-[#111827]">{orderRef}</span>
              </p>
            </div>

            {/* Warning banner */}
            <div className="mx-6 flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-3">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
              </span>
              <p className="text-xs font-semibold text-red-700" style={{ fontFamily: "Manrope, sans-serif" }}>
                IMPORTANT: Use 'Send Money' only. Do not 'Cash Out'.
              </p>
            </div>

            {/* Method selector */}
            <div className="mt-8 px-6">
              <p className="mb-4 text-[10px] font-bold uppercase tracking-widest text-neutral-400" style={{ fontFamily: "Sora, sans-serif" }}>
                Select Payment Method
              </p>
              <div className="grid grid-cols-3 gap-3">
                {paymentMethods.map((m) => {
                  const selected = method === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => { setMethod(m.id); form.setValue("paymentMethod", m.name); }}
                      className={`flex min-h-[88px] flex-col items-center justify-center rounded-2xl p-3 transition-all ${
                        selected
                          ? "border-2 border-[#E2136E] bg-[#FDF2F8]"
                          : "border border-neutral-100 bg-neutral-50 opacity-70 hover:opacity-100"
                      }`}
                      aria-pressed={selected}
                    >
                      {m.logo ? (
                        <img
                          src={m.logo}
                          alt={m.name}
                          className={`mb-2 h-10 w-10 rounded-lg border bg-white object-contain p-0.5 shadow-sm transition ${selected ? "" : "grayscale"}`}
                        />
                      ) : (
                        <div className="mb-2 grid h-10 w-10 place-items-center rounded-lg text-[10px] font-bold text-white shadow-sm" style={{ backgroundColor: m.color }}>
                          {m.name.split(" ")[0]}
                        </div>
                      )}
                      <span
                        className={`text-[10px] font-bold ${selected ? "text-[#E2136E]" : "text-neutral-400"}`}
                        style={{ fontFamily: "Manrope, sans-serif" }}
                      >
                        {m.name.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Transaction details card */}
            <div className="mx-6 mt-6 rounded-2xl border border-dashed border-neutral-200 bg-neutral-50 p-5">
              <div className="space-y-4">
                <ReceiptRow label={`${active.name.split(" ")[0]} Number`} value={active.number} copyValue={active.number} />
                <div className="border-t border-neutral-200/60" />
                <ReceiptRow label="Exact Amount" value={formatCurrency(total)} copyValue={String(total)} />
                <div className="border-t border-neutral-200/60" />
                <ReceiptRow label="Reference" value={orderRef} copyValue={orderRef} />
              </div>
            </div>

            {/* Instructions */}
            <div className="px-8 py-6">
              <ol className="list-decimal space-y-3 pl-4 text-xs font-medium leading-relaxed text-neutral-600" style={{ fontFamily: "Manrope, sans-serif" }}>
                {active.instructions.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>

            {/* Quick send CTA */}
            <div className="px-6 pb-8">
              <a
                href={whatsappLink(buildPaymentProofMessage({ orderReference: orderRef, paymentMethod: active.name, amount: total, transactionId: "(add after payment)", senderNumber: "(add your number)" }))}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#111827] py-4 text-sm font-bold text-white shadow-lg shadow-neutral-200 transition-all active:scale-[0.98]"
                style={{ fontFamily: "Sora, sans-serif" }}
              >
                <span>Confirm Payment on WhatsApp</span>
                <WhatsAppIcon className="h-4 w-4" />
              </a>
              <p className="mt-3 text-center text-[11px] text-neutral-500">
                Or fill the verified proof form to auto-fill your Transaction ID.
              </p>
            </div>
          </div>


          <form className="rounded-[2rem] border border-white/60 bg-white p-6 shadow-[0_20px_50px_rgba(226,19,110,0.08)]">
            <h2 className="text-lg font-bold text-[#111827]" style={{ fontFamily: "Sora, sans-serif" }}>Submit payment proof</h2>
            <p className="mt-1 text-xs text-neutral-500" style={{ fontFamily: "Manrope, sans-serif" }}>After Send Money, submit these details. Screenshots must be attached manually after the message opens.</p>
            <div className="mt-4 grid gap-3">
              <div>
                <Label>Payment method</Label>
                <Input value={active.name} readOnly />
              </div>
              <div>
                <Label htmlFor="transactionId">Transaction ID</Label>
                <Input id="transactionId" {...form.register("transactionId")} placeholder="e.g. 9A7B2CDE" inputMode="text" autoComplete="off" />
                {form.formState.errors.transactionId && <p className="mt-1 text-xs text-destructive">{form.formState.errors.transactionId.message}</p>}
              </div>
              <div>
                <Label htmlFor="senderNumber">Sender number</Label>
                <Input id="senderNumber" {...form.register("senderNumber")} placeholder="Your Send Money number" inputMode="tel" autoComplete="tel" />
                {form.formState.errors.senderNumber && <p className="mt-1 text-xs text-destructive">{form.formState.errors.senderNumber.message}</p>}
              </div>
              <div>
                <Label>Payment screenshot</Label>
                <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-200 bg-neutral-50 p-6 text-sm text-neutral-500 hover:bg-neutral-100">
                  <Upload className="h-4 w-4" /> Tap to select screenshot
                  <input type="file" accept="image/*" className="hidden" />
                </label>
                <p className="mt-1 text-[11px] text-neutral-500">Note: Screenshots cannot be auto-attached via web link. Please attach it manually after WhatsApp or Telegram opens.</p>
              </div>
            </div>

            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <Button type="button" variant="whatsapp" size="lg" className="gap-2" onClick={form.handleSubmit((d) => submit(d, "whatsapp"))}>
                <WhatsAppIcon className="h-5 w-5" /> Send proof via WhatsApp
              </Button>
              <Button type="button" variant="telegram" size="lg" className="gap-2" onClick={form.handleSubmit((d) => submit(d, "telegram"))}>
                <TelegramIcon className="h-5 w-5" /> Send proof via Telegram
              </Button>
            </div>
            <div className="mt-4 text-center text-xs text-neutral-500">
              Need help? <Link to="/support" className="text-[#E2136E] hover:underline">Contact support</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function ReceiptRow({ label, value, copyValue }: { label: string; value: string; copyValue: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0 space-y-0.5">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400" style={{ fontFamily: "Manrope, sans-serif" }}>
          {label}
        </p>
        <p className="truncate text-base font-bold text-[#111827]" style={{ fontFamily: "Sora, sans-serif" }}>
          {value}
        </p>
      </div>
      <CopyButton value={copyValue} label="Copy" className="shrink-0 rounded-lg bg-[#0EA5E9]/10 px-3 py-1.5 text-[10px] font-bold text-[#0EA5E9] hover:bg-[#0EA5E9]/20" />
    </div>
  );
}
