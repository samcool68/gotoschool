import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Building2, CreditCard, Smartphone, CheckCircle2 } from "lucide-react";
import { recordPayment } from "@/lib/payments.functions";
import { useAuth } from "@/lib/auth-context";

type Search = {
  amount: number;
  annual?: number;
  visiting?: number;
  admission?: number;
  tuition?: number;
  months?: number;
  school: string;
  branch: string;
  grade: string;
};

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Go To School .com" }] }),
  validateSearch: (s: Record<string, unknown>): Search => ({
    amount: Number(s.amount) || 0,
    annual: s.annual != null ? Number(s.annual) : undefined,
    visiting: s.visiting != null ? Number(s.visiting) : undefined,
    admission: s.admission != null ? Number(s.admission) : undefined,
    tuition: s.tuition != null ? Number(s.tuition) : undefined,
    months: s.months != null ? Number(s.months) : undefined,
    school: String(s.school ?? ""),
    branch: String(s.branch ?? ""),
    grade: String(s.grade ?? ""),
  }),
  component: Checkout,
});

const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

type Method = "card" | "bank" | "upi";

const METHODS: { id: Method; label: string; desc: string; icon: typeof CreditCard }[] = [
  { id: "card", label: "Credit / Debit card", desc: "Visa, Mastercard, RuPay", icon: CreditCard },
  { id: "bank", label: "Net banking", desc: "All major Indian banks", icon: Building2 },
  { id: "upi", label: "UPI", desc: "GPay, PhonePe, Paytm, BHIM", icon: Smartphone },
];

function Checkout() {
  const { amount, annual, visiting, admission, tuition, months, school, branch, grade } = Route.useSearch();
  const [method, setMethod] = useState<Method>("upi");
  const [paid, setPaid] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const save = useServerFn(recordPayment);

  async function handlePay() {
    if (!user) {
      navigate({ to: "/auth" });
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await save({
        data: {
          school_name: school,
          branch_location: branch,
          grade,
          plan_months: months ?? 1,
          amount,
          breakdown: {
            visiting: visiting ?? 0,
            admission: admission ?? 0,
            tuition: tuition ?? 0,
            annual: annual ?? 0,
          },
          payment_method: method,
        },
      });
      setPaid(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed to record");
    } finally {
      setSubmitting(false);
    }
  }

  if (paid) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-5">
        <div className="max-w-md text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-primary" />
          <h1 className="mt-4 text-2xl font-semibold text-foreground">Payment successful</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {inr(amount)} received for {grade} at {school}, {branch}. A receipt has been emailed.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Back to schools
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-5 py-6 sm:py-10">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        <h1 className="mt-4 text-2xl font-semibold text-foreground sm:text-3xl">Checkout</h1>

        <div className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Order summary</p>
          <p className="mt-1 font-semibold text-foreground">{school || "—"}</p>
          <p className="text-sm text-muted-foreground">{branch} · {grade}</p>
          {(visiting || admission || tuition) ? (
            <ul className="mt-4 space-y-1.5 border-t border-border pt-3 text-sm">
              {visiting ? (
                <li className="flex justify-between text-muted-foreground">
                  <span>Campus visiting fee <span className="text-[11px]">(non-refundable)</span></span>
                  <span>{inr(visiting)}</span>
                </li>
              ) : null}
              {admission ? (
                <li className="flex justify-between text-muted-foreground">
                  <span>Admission block fee <span className="text-[11px]">(refundable)</span></span>
                  <span>{inr(admission)}</span>
                </li>
              ) : null}
              {tuition ? (
                <li className="flex justify-between text-muted-foreground">
                  <span>
                    Tuition {months && months > 1 ? `(instalment 1 of ${months})` : "(annual)"}
                  </span>
                  <span>{inr(tuition)}</span>
                </li>
              ) : null}
              {(() => {
                const rest = amount - (visiting ?? 0) - (admission ?? 0) - (tuition ?? 0);
                return rest > 0 ? (
                  <li className="flex justify-between text-muted-foreground">
                    <span>Other annual fees</span>
                    <span>{inr(rest)}</span>
                  </li>
                ) : null;
              })()}
            </ul>
          ) : null}
          <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
            <span className="text-sm text-muted-foreground">Due today</span>
            <span className="text-xl font-semibold text-foreground">{inr(amount)}</span>
          </div>
          {months && months > 1 && tuition ? (
            <p className="mt-1 text-right text-[11px] text-muted-foreground">
              then {months - 1} × {inr(tuition)} monthly
            </p>
          ) : null}
          {annual ? (
            <p className="mt-1 text-right text-[11px] text-muted-foreground">
              Annual total {inr(annual)}
            </p>
          ) : null}
        </div>

        <h2 className="mt-8 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Payment method
        </h2>
        <ul className="mt-3 space-y-2">
          {METHODS.map((m) => {
            const Icon = m.icon;
            const active = method === m.id;
            return (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
                    active ? "border-primary bg-primary/5" : "border-border bg-card hover:bg-muted/50"
                  }`}
                >
                  <Icon className={`h-5 w-5 ${active ? "text-primary" : "text-muted-foreground"}`} />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-foreground">{m.label}</p>
                    <p className="text-xs text-muted-foreground">{m.desc}</p>
                  </div>
                  <span
                    className={`h-4 w-4 rounded-full border ${
                      active ? "border-primary bg-primary" : "border-border"
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>

        {!loading && !user ? (
          <div className="mt-6 rounded-xl border border-border bg-card p-4 text-sm">
            <p className="text-muted-foreground">Please sign in to complete your payment.</p>
            <Link
              to="/auth"
              className="mt-3 inline-flex rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Sign in to continue
            </Link>
          </div>
        ) : null}
        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
        <button
          type="button"
          disabled={amount <= 0 || submitting || !user}
          onClick={handlePay}
          className="mt-6 w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {submitting ? "Processing…" : `Pay ${inr(amount)}`}
        </button>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          Demo checkout — no real payment is processed.
        </p>
      </div>
    </div>
  );
}