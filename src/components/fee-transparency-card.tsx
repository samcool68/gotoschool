import { useState } from "react";
import { Info, IndianRupee } from "lucide-react";

type FeeSlice = { label: string; value: number; color: string };

const FEES: FeeSlice[] = [
  { label: "One-Time Admission Fee", value: 45000, color: "#0f766e" },
  { label: "Tuition Fee (Annual)", value: 92000, color: "#1e3a8a" },
  { label: "Mandatory Extras (Books/Uniforms)", value: 18000, color: "#f59e0b" },
];

const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

/** Pie built from a conic-gradient — no chart lib required. */
export function FeeTransparencyCard() {
  const [hint, setHint] = useState(false);
  const total = FEES.reduce((a, b) => a + b.value, 0);

  let acc = 0;
  const stops = FEES.map((f) => {
    const start = (acc / total) * 100;
    acc += f.value;
    const end = (acc / total) * 100;
    return `${f.color} ${start}% ${end}%`;
  }).join(", ");

  return (
    <div className="font-sans rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Fee Transparency</p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900">Where your money goes</h3>
        </div>
        <div className="relative">
          <button
            type="button"
            onMouseEnter={() => setHint(true)}
            onMouseLeave={() => setHint(false)}
            onFocus={() => setHint(true)}
            onBlur={() => setHint(false)}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="More info"
          >
            <Info className="h-4 w-4" />
          </button>
          {hint && (
            <span className="absolute right-0 top-full z-10 mt-1 w-56 rounded-lg bg-slate-900 px-3 py-2 text-xs text-white shadow-lg">
              Fees are subject to change based on the grade level.
            </span>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
        <div
          className="relative h-36 w-36 shrink-0 rounded-full"
          style={{ background: `conic-gradient(${stops})` }}
          role="img"
          aria-label="Fee breakdown pie chart"
        >
          <div className="absolute inset-3 flex flex-col items-center justify-center rounded-full bg-white shadow-inner">
            <span className="inline-flex items-center text-[10px] uppercase tracking-wide text-slate-500">
              <IndianRupee className="h-3 w-3" /> Total
            </span>
            <span className="text-base font-semibold text-slate-900">{inr(total)}</span>
          </div>
        </div>

        <ul className="w-full space-y-3">
          {FEES.map((f) => {
            const pct = Math.round((f.value / total) * 100);
            return (
              <li key={f.label}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="inline-flex items-center gap-2 text-slate-700">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: f.color }} />
                    {f.label}
                  </span>
                  <span className="font-semibold text-slate-900">{inr(f.value)}</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: f.color }} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}