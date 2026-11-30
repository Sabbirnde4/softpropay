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
import { toast } from "sonner";

const search = z.object({ ref: z.string().optional(), amount: z.coerce.number().optional() });

const proofSchema = z.object({
  paymentMethod: z.string().min(1),
  transactionId: z.string().min(4, "Enter the Transaction ID"),
  senderNumber: z.string().min(6, "Enter the sender number"),
});
type ProofData = z.infer<typeof proofSchema>;

export const Route = createFileRoute("/payment")({
  validateSearch: (s) => search.parse(s),
  head: () => ({ meta: [{ title: "Send Money Payment — SoftProPay" }, { name: "description", content: "Complete manual Send Money payment and submit your transaction details." }, { name: "robots", content: "noindex, nofollow" }] }),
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
    try {
      const msg = buildPaymentProofMessage({
        orderReference: orderRef,
        paymentMethod: data.paymentMethod,
        amount: total,
        transactionId: data.transactionId,
        senderNumber: data.senderNumber,
      });
      const url = channel === "whatsapp" ? whatsappLink(msg) : telegramLink(msg);
      if (typeof window !== "undefined") {
        const opened = window.open(url, "_blank");
        if (!opened) {
          // Pop-up blocked — fall back to same-tab navigation so the flow still completes
          window.location.href = url;
        }
      }
      clear();
      navigate({ to: "/order-success", search: { ref: orderRef, amount: total, channel } });
    } catch (err) {
      console.error("[payment-submit]", err);
      toast.error("Couldn't open the messenger. Please copy the details manually and try again.");
    }
  };

  return (
    <div className="container-page py-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold sm:text-2xl md:text-3xl">Send Money payment</h1>
        <p className="text-sm text-muted-foreground">Order Reference: <span className="font-mono font-semibold text-foreground">{orderRef}</span> · Amount: <span className="font-semibold text-foreground">{formatCurrency(total)}</span></p>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <p><strong>Do not use Cash Out.</strong> Please use <strong>Send Money</strong> only.</p>
        </div>
        <div className="flex items-start gap-2 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <p>Your order will be processed after manual payment verification.</p>
        </div>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {paymentMethods.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => { setMethod(m.id); form.setValue("paymentMethod", m.name); }}
            className={`rounded-2xl border p-4 text-left transition ${method === m.id ? "border-primary bg-primary/5" : "hover:border-primary/50"}`}
          >
            <div className="flex items-center gap-2">
              {m.logo ? (
                <img src={m.logo} alt={m.name} className="h-8 w-8 rounded-md object-contain bg-white p-0.5 border" />
              ) : (
                <span className="grid h-8 w-8 place-items-center rounded-md text-white text-xs font-bold" style={{ backgroundColor: m.color }}>{m.name.charAt(0)}</span>
              )}
              <span className="font-semibold">{m.name}</span>
            </div>
            <div className="mt-2 text-xs text-muted-foreground">{m.accountType} · {m.accountHolder}</div>
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5">
          <h2 className="text-lg font-semibold">{active.name} instructions</h2>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between rounded-lg border bg-muted/40 p-3">
              <div>
                <div className="text-xs text-muted-foreground">Send Money Number</div>
                <div className="font-mono text-lg font-bold">{active.number}</div>
              </div>
              <CopyButton value={active.number} label="Copy" />
            </div>
            <div className="flex items-center justify-between rounded-lg border bg-muted/40 p-3">
              <div>
                <div className="text-xs text-muted-foreground">Amount to send</div>
                <div className="font-mono text-lg font-bold">{formatCurrency(total)}</div>
              </div>
              <CopyButton value={String(total)} label="Copy" />
            </div>
            <div className="flex items-center justify-between rounded-lg border bg-muted/40 p-3">
              <div>
                <div className="text-xs text-muted-foreground">Order reference</div>
                <div className="font-mono text-lg font-bold">{orderRef}</div>
              </div>
              <CopyButton value={orderRef} label="Copy" />
            </div>
          </div>
          <ol className="mt-4 list-inside list-decimal space-y-1 text-sm text-muted-foreground">
            {active.instructions.map((i) => <li key={i}>{i}</li>)}
          </ol>
          <div className="mt-4 rounded-lg border border-warning/40 bg-warning/10 p-3 text-xs">
            Do not add unnecessary reference text unless instructed. Do not use Cash Out.
          </div>
        </div>

        <form className="rounded-2xl border bg-card p-5">
          <h2 className="text-lg font-semibold">Submit payment proof</h2>
          <p className="mt-1 text-xs text-muted-foreground">After Send Money, submit these details. Screenshots must be attached manually after the message opens.</p>
          <div className="mt-4 grid gap-3">
            <div>
              <Label>Payment method</Label>
              <Input value={active.name} readOnly />
            </div>
            <div>
              <Label htmlFor="transactionId">Transaction ID</Label>
              <Input id="transactionId" {...form.register("transactionId")} placeholder="e.g. 9A7B2CDE" />
              {form.formState.errors.transactionId && <p className="mt-1 text-xs text-destructive">{form.formState.errors.transactionId.message}</p>}
            </div>
            <div>
              <Label htmlFor="senderNumber">Sender number</Label>
              <Input id="senderNumber" {...form.register("senderNumber")} placeholder="Your Send Money number" />
              {form.formState.errors.senderNumber && <p className="mt-1 text-xs text-destructive">{form.formState.errors.senderNumber.message}</p>}
            </div>
            <div>
              <Label>Payment screenshot</Label>
              <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed p-6 text-sm text-muted-foreground hover:bg-accent">
                <Upload className="h-4 w-4" /> Tap to select screenshot
                <input type="file" accept="image/*" className="hidden" />
              </label>
              <p className="mt-1 text-[11px] text-muted-foreground">Note: Screenshots cannot be auto-attached via web link. Please attach it manually after WhatsApp or Telegram opens.</p>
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
          <div className="mt-4 text-center text-xs text-muted-foreground">
            Need help? <Link to="/support" className="text-primary hover:underline">Contact support</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
