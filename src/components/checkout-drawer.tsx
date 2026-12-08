import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import QRCode from "qrcode";
import { CreditCard, Lock, Loader2, CheckCircle2, QrCode, X, ArrowLeft, Ticket, Calendar, MapPin, Sparkles } from "lucide-react";
import { createBooking } from "@/lib/events.functions";
import { useAuth } from "@/lib/auth-context";

const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

const PROCESSING_FEE = 49;
const PROSPECTUS_FEE = 1200;

type Props = {
  open: boolean;
  onClose: () => void;
  onBooked: () => void;
  event: { id: string; title: string; school_name: string; base_price: number; type: string };
  slot: { id: string; start_time: string };
  seats: string[];
};

type Step = "summary" | "payment" | "success";

export function CheckoutDrawer({ open, onClose, onBooked, event, slot, seats }: Props) {
  const [step, setStep] = useState<Step>("summary");
  const [prospectus, setProspectus] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<{ bookingId: string; qrPayload: string } | null>(null);
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "", zip: "" });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  const book = useServerFn(createBooking);

  const subtotal = event.base_price * seats.length;
  const addOns = prospectus ? PROSPECTUS_FEE : 0;
  const total = subtotal + PROCESSING_FEE + addOns;

  useEffect(() => {
    if (!open) {
      setStep("summary");
      setBooking(null);
      setError(null);
      setCard({ number: "", expiry: "", cvc: "", zip: "" });
    }
  }, [open]);

  useEffect(() => {
    if (step === "success" && booking && canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, booking.qrPayload, { width: 200, margin: 1 }).catch(() => {});
    }
  }, [step, booking]);

  const cardValid = useMemo(() => {
    return (
      card.number.replace(/\s/g, "").length === 16 &&
      /^\d{2}\/\d{2}$/.test(card.expiry) &&
      /^\d{3,4}$/.test(card.cvc) &&
      card.zip.length >= 4
    );
  }, [card]);

  async function handlePay() {
    setSubmitting(true);
    setError(null);
    try {
      await new Promise((r) => setTimeout(r, 1200)); // simulate authorization
      const res = await book({
        data: {
          slot_id: slot.id,
          seats,
          amount: total,
          add_ons: prospectus ? { prospectus: PROSPECTUS_FEE } : {},
        },
      });
      setBooking(res);
      setStep("success");
      onBooked();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in"
        onClick={submitting ? undefined : onClose}
      />
      <aside className="relative flex h-full w-full max-w-md flex-col bg-background shadow-2xl animate-slide-in-right">
        <header className="flex items-center justify-between border-b border-border p-4">
          <div className="flex items-center gap-2">
            {step === "payment" && (
              <button
                onClick={() => setStep("summary")}
                className="rounded-full p-1.5 hover:bg-muted"
                aria-label="Back"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">
                {step === "success" ? "Booking confirmed" : "Secure checkout"}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 hover:bg-muted" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-5">
          {!user && step !== "success" ? (
            <div className="rounded-2xl border border-border bg-card p-6 text-center">
              <Ticket className="mx-auto h-8 w-8 text-primary" />
              <p className="mt-3 text-sm text-foreground">Sign in to complete your booking.</p>
              <button
                onClick={() => {
                  onClose();
                  navigate({ to: "/auth" });
                }}
                className="mt-4 inline-flex rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground"
              >
                Sign in to continue
              </button>
            </div>
          ) : step === "summary" ? (
            <div className="animate-fade-in space-y-5">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Order summary</p>
                <h2 className="mt-1 text-lg font-semibold text-foreground">{event.title}</h2>
                <p className="text-sm text-muted-foreground">{event.school_name}</p>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  {new Date(slot.start_time).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-4">
                <p className="text-xs font-semibold text-muted-foreground">Selected seats</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {seats.map((s) => (
                    <span key={s} className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-mono font-semibold text-primary">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <ul className="space-y-2 text-sm">
                <li className="flex justify-between text-muted-foreground">
                  <span>Base registration × {seats.length}</span>
                  <span>{inr(subtotal)}</span>
                </li>
                <li className="flex justify-between text-muted-foreground">
                  <span>Processing fee</span>
                  <span>{inr(PROCESSING_FEE)}</span>
                </li>
                <li className="flex items-start justify-between rounded-xl border border-border bg-card p-3">
                  <label className="flex flex-1 cursor-pointer items-start gap-2">
                    <input
                      type="checkbox"
                      checked={prospectus}
                      onChange={(e) => setProspectus(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-primary"
                    />
                    <span>
                      <span className="text-sm font-medium text-foreground">Add prospectus booklet</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">Premium printed guide couriered to your address</span>
                    </span>
                  </label>
                  <span className="text-sm font-medium text-foreground">+{inr(PROSPECTUS_FEE)}</span>
                </li>
              </ul>

              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="text-sm text-muted-foreground">Total due</span>
                <span className="text-2xl font-semibold text-foreground">{inr(total)}</span>
              </div>

              <button
                onClick={() => setStep("payment")}
                className="w-full rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Continue to payment
              </button>
            </div>
          ) : step === "payment" ? (
            <div className="animate-fade-in space-y-5">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Card details</p>
                <p className="mt-1 text-sm text-muted-foreground">Paying {inr(total)}</p>
              </div>

              <div className="space-y-3">
                <label className="block">
                  <span className="text-xs font-medium text-muted-foreground">Card number</span>
                  <div className="relative mt-1">
                    <CreditCard className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      value={card.number}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, "").slice(0, 16);
                        const formatted = raw.replace(/(.{4})/g, "$1 ").trim();
                        setCard((c) => ({ ...c, number: formatted }));
                      }}
                      placeholder="4242 4242 4242 4242"
                      className="h-11 w-full rounded-lg border border-border bg-background pl-10 pr-3 text-sm font-mono tracking-wide outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs font-medium text-muted-foreground">Expiry (MM/YY)</span>
                    <input
                      value={card.expiry}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, "").slice(0, 4);
                        const formatted = raw.length > 2 ? raw.slice(0, 2) + "/" + raw.slice(2) : raw;
                        setCard((c) => ({ ...c, expiry: formatted }));
                      }}
                      placeholder="12/28"
                      className="mt-1 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm font-mono outline-none focus:ring-2 focus:ring-primary"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-muted-foreground">CVC</span>
                    <input
                      value={card.cvc}
                      onChange={(e) => setCard((c) => ({ ...c, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) }))}
                      placeholder="123"
                      className="mt-1 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm font-mono outline-none focus:ring-2 focus:ring-primary"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-xs font-medium text-muted-foreground">Postal code</span>
                  <input
                    value={card.zip}
                    onChange={(e) => setCard((c) => ({ ...c, zip: e.target.value.slice(0, 10) }))}
                    placeholder="500001"
                    className="mt-1 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm font-mono outline-none focus:ring-2 focus:ring-primary"
                  />
                </label>
              </div>

              {error ? <p className="text-sm text-destructive">{error}</p> : null}

              <button
                onClick={handlePay}
                disabled={!cardValid || submitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Authorizing…
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" /> Pay {inr(total)}
                  </>
                )}
              </button>
              <p className="flex items-center justify-center gap-1 text-center text-[11px] text-muted-foreground">
                <Lock className="h-3 w-3" /> Demo checkout — no real payment is processed.
              </p>
            </div>
          ) : (
            <div className="animate-scale-in space-y-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <CheckCircle2 className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-foreground">You're in!</h2>
                <p className="mt-1 text-sm text-muted-foreground">Your digital pass is ready.</p>
              </div>

              <div className="rounded-2xl border-2 border-dashed border-border bg-card p-5 text-left">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Entry pass</p>
                    <h3 className="mt-1 truncate text-sm font-semibold text-foreground">{event.title}</h3>
                    <p className="truncate text-xs text-muted-foreground">{event.school_name}</p>
                  </div>
                  <Sparkles className="h-4 w-4 shrink-0 text-primary" />
                </div>
                <div className="mt-4 flex items-center justify-center rounded-xl bg-white p-3">
                  <canvas ref={canvasRef} />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-[10px] uppercase text-muted-foreground">Date & time</p>
                    <p className="mt-0.5 font-medium text-foreground">
                      {new Date(slot.start_time).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-muted-foreground">Seats</p>
                    <p className="mt-0.5 font-mono font-medium text-foreground">{seats.join(", ")}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-[10px] uppercase text-muted-foreground">Booking ID</p>
                    <p className="mt-0.5 font-mono text-[11px] text-foreground">{booking?.qrPayload}</p>
                  </div>
                </div>
                <p className="mt-4 flex items-center justify-center gap-1 text-[11px] text-muted-foreground">
                  <QrCode className="h-3 w-3" /> Show this at the entrance
                </p>
              </div>

              <button
                onClick={onClose}
                className="w-full rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}