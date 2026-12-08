import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, useMemo } from "react";
import { ArrowLeft, Minus, Plus } from "lucide-react";
import { getBranch } from "@/lib/schools.functions";
import {
  scaleFee,
  VISITING_FEE,
  ADMISSION_BLOCK_FEE,
  TUITION_PLANS,
  planMonths,
  type TuitionPlanId,
} from "@/lib/grades";

export const Route = createFileRoute("/schools/$name/branches/$branchId/grades/$grade")({
  head: ({ params }) => ({
    meta: [{ title: `${decodeURIComponent(params.grade)} — Fees` }],
  }),
  component: GradeFees,
});

const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

type FeeKey = "academic_fee" | "sports_fee" | "extracurricular_fee" | "transport_fee" | "trip_fee";

const FEE_ITEMS: { key: FeeKey; label: string; desc: string; required?: boolean }[] = [
  { key: "academic_fee", label: "Academic tuition", desc: "Mandatory annual tuition", required: true },
  { key: "sports_fee", label: "Sports programme", desc: "Coaching, kit & inter-school events" },
  { key: "extracurricular_fee", label: "Extra-curricular", desc: "Music, art, robotics & clubs" },
  { key: "transport_fee", label: "Transport", desc: "Annual bus route fee" },
  { key: "trip_fee", label: "Trips & picnics", desc: "Annual outings and excursions" },
];

function GradeFees() {
  const { name, branchId, grade } = Route.useParams();
  const navigate = useNavigate();
  const fetchBranch = useServerFn(getBranch);
  const { data: branch, isLoading } = useQuery({
    queryKey: ["branch", branchId],
    queryFn: () => fetchBranch({ data: { id: branchId } }),
  });

  const [qty, setQty] = useState<Record<FeeKey, number>>({
    academic_fee: 1,
    sports_fee: 1,
    extracurricular_fee: 0,
    transport_fee: 0,
    trip_fee: 0,
  });
  const [plan, setPlan] = useState<TuitionPlanId>("one_time");
  const [includeVisiting, setIncludeVisiting] = useState(false);
  const [includeAdmission, setIncludeAdmission] = useState(false);
  const tuitionOptional = includeVisiting || includeAdmission;

  const tuitionAnnual = useMemo(
    () => (branch ? scaleFee(Number(branch.academic_fee), grade) * (qty.academic_fee ?? 0) : 0),
    [branch, qty.academic_fee, grade],
  );
  const months = planMonths(plan);
  const tuitionPerInstallment = Math.round(tuitionAnnual / months);

  const othersTotal = useMemo(() => {
    if (!branch) return 0;
    return FEE_ITEMS.filter((it) => it.key !== "academic_fee").reduce(
      (sum, it) => sum + scaleFee(Number(branch[it.key]), grade) * (qty[it.key] ?? 0),
      0,
    );
  }, [branch, qty, grade]);

  const visitingAmt = includeVisiting ? VISITING_FEE : 0;
  const admissionAmt = includeAdmission ? ADMISSION_BLOCK_FEE : 0;
  const annualTotal = tuitionAnnual + othersTotal + visitingAmt + admissionAmt;
  // Due today: only include visiting / admission block when the user opts in.
  const dueToday = visitingAmt + admissionAmt + tuitionPerInstallment + othersTotal;

  const inc = (k: FeeKey) => setQty((p) => ({ ...p, [k]: (p[k] ?? 0) + 1 }));
  const dec = (k: FeeKey, required?: boolean) =>
    setQty((p) => ({ ...p, [k]: Math.max(required ? 1 : 0, (p[k] ?? 0) - 1) }));

  return (
    <div className="min-h-screen bg-background pb-32">
      <div className="mx-auto max-w-3xl px-5 py-6 sm:py-10">
        <Link
          to="/schools/$name/branches/$branchId"
          params={{ name, branchId }}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to grades
        </Link>

        {isLoading || !branch ? (
          <p className="mt-6 text-muted-foreground">Loading…</p>
        ) : (
          <>
            <div className="mt-4">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">{grade}</p>
              <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">{branch.name}</h1>
              <p className="text-sm text-muted-foreground">{branch.branch_location} · {branch.syllabus_type}</p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {branch.available_seats} admission{branch.available_seats === 1 ? "" : "s"} remaining
              </p>
            </div>

            {branch.admissions_status === "Closed" ? (
              <div className="mt-8 rounded-2xl border border-border bg-card p-6 text-center shadow-[var(--shadow-card)]">
                <p className="text-sm font-semibold uppercase tracking-wide text-destructive">Admissions closed</p>
                <p className="mt-3 text-base text-foreground">Sorry, we will let you know if anything changes.</p>
                <p className="mt-2 text-sm text-muted-foreground">Meanwhile, please explore other options available. Thank you.</p>
              </div>
            ) : (
            <>

            <div className="mt-8 rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Optional one-time add-ons</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Added to your bill only when selected.
              </p>
              <label className="mt-3 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={includeVisiting}
                    onChange={(e) => setIncludeVisiting(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-primary"
                  />
                  <div>
                    <p className="font-medium text-foreground">Campus visiting fee</p>
                    <p className="text-xs text-muted-foreground">Locks your visit slot · non-refundable</p>
                  </div>
                </div>
                <span className="font-semibold">{inr(VISITING_FEE)}</span>
              </label>
              <label className="mt-2 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={includeAdmission}
                    onChange={(e) => setIncludeAdmission(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-primary"
                  />
                  <div>
                    <p className="font-medium text-foreground">Admission block fee</p>
                    <p className="text-xs text-muted-foreground">Holds your seat · fully refundable</p>
                  </div>
                </div>
                <span className="font-semibold">{inr(ADMISSION_BLOCK_FEE)}</span>
              </label>
            </div>

            <h2 className="mt-6 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Build your annual fee
            </h2>
            <ul className="mt-3 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
              {FEE_ITEMS.map((it) => {
                const unit = scaleFee(Number(branch[it.key]), grade);
                const q = qty[it.key];
                const isRequired = it.required && !(it.key === "academic_fee" && tuitionOptional);
                return (
                  <li key={it.key} className="flex items-center gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-foreground">{it.label}</p>
                        {isRequired ? (
                          <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-primary">
                            Required
                          </span>
                        ) : it.key === "academic_fee" && tuitionOptional ? (
                          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase text-muted-foreground">
                            Optional
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-muted-foreground">{it.desc}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{inr(unit)} each</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => dec(it.key, isRequired)}
                        disabled={q <= (isRequired ? 1 : 0)}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted disabled:opacity-40"
                        aria-label={`Decrease ${it.label}`}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-6 text-center text-sm font-semibold">{q}</span>
                      <button
                        type="button"
                        onClick={() => inc(it.key)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
                        aria-label={`Increase ${it.label}`}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="w-20 text-right text-sm font-semibold">{inr(unit * q)}</div>
                  </li>
                );
              })}
            </ul>

            {tuitionAnnual > 0 && (
              <div className="mt-6 rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Academic tuition payment plan</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Split the annual tuition of {inr(tuitionAnnual)} across equal monthly instalments (no extra cost).
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {TUITION_PLANS.map((p) => {
                    const active = plan === p.id;
                    const each = Math.round(tuitionAnnual / p.months);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPlan(p.id)}
                        className={`rounded-xl border p-3 text-left text-xs transition-colors ${
                          active ? "border-primary bg-primary/5" : "border-border bg-background hover:bg-muted/50"
                        }`}
                      >
                        <p className="font-semibold text-foreground">{p.label}</p>
                        <p className="mt-1 text-muted-foreground">
                          {p.months === 1 ? inr(each) : `${p.months} × ${inr(each)}`}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            </>
            )}
          </>
        )}
      </div>

      {branch?.admissions_status !== "Closed" && (
      <div className="fixed inset-x-0 bottom-0 border-t border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-4">
          <div>
            <p className="text-xs text-muted-foreground">
              Due today{months > 1 ? ` (then ${months - 1} × ${inr(tuitionPerInstallment)})` : ""}
            </p>
            <p className="text-xl font-semibold text-foreground">{inr(dueToday)}</p>
            <p className="text-[11px] text-muted-foreground">Annual total {inr(annualTotal)}</p>
          </div>
          <button
            type="button"
            disabled={dueToday <= 0}
            onClick={() =>
              navigate({
                to: "/checkout",
                search: {
                  amount: dueToday,
                  annual: annualTotal,
                  visiting: visitingAmt,
                  admission: admissionAmt,
                  tuition: tuitionPerInstallment,
                  months,
                  school: branch?.name ?? "",
                  branch: branch?.branch_location ?? "",
                  grade,
                },
              })
            }
            className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            Proceed to pay
          </button>
        </div>
      </div>
      )}
    </div>
  );
}