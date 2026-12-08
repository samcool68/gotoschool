import { useState } from "react";
import { Scale, X, Check } from "lucide-react";

type School = {
  id: string;
  name: string;
  admissionFee: number;
  termFee: number;
  board: string;
  ratio: string;
  distanceKm: number;
};

const MOCK: School[] = [
  { id: "1", name: "Ganges Valley School", admissionFee: 45000, termFee: 62000, board: "CBSE", ratio: "1 : 18", distanceKm: 4.2 },
  { id: "2", name: "Oakridge International", admissionFee: 75000, termFee: 95000, board: "IB", ratio: "1 : 14", distanceKm: 7.8 },
  { id: "3", name: "Delhi Public School", admissionFee: 35000, termFee: 48000, board: "CBSE", ratio: "1 : 22", distanceKm: 3.1 },
];

const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

/**
 * Plug-and-play compare tray + modal. Uses local state + mock data.
 * Drop <CompareTray /> anywhere; it self-manages selection and dialog.
 */
export function CompareTray() {
  const [selected, setSelected] = useState<string[]>(["1", "2"]);
  const [open, setOpen] = useState(false);

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id].slice(0, 3)));

  const picked = MOCK.filter((s) => selected.includes(s.id));

  return (
    <div className="font-sans">
      {/* Demo chips so tray is visible without wiring to real cards */}
      <div className="flex flex-wrap gap-2 p-4">
        {MOCK.map((s) => {
          const active = selected.includes(s.id);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => toggle(s.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                active ? "border-emerald-600 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {active ? <Check className="h-3 w-3" /> : <Scale className="h-3 w-3" />}
              {s.name}
            </button>
          );
        })}
      </div>

      {selected.length > 0 && (
        <div className="fixed inset-x-0 bottom-4 z-50 mx-auto flex w-[calc(100%-2rem)] max-w-2xl items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-2xl backdrop-blur">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-900 text-white">
              <Scale className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {selected.length} School{selected.length === 1 ? "" : "s"} Selected
              </p>
              <p className="text-xs text-slate-500">Pick up to 3 to compare side by side</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelected([])}
              className="hidden rounded-full p-2 text-slate-500 hover:bg-slate-100 sm:inline-flex"
              aria-label="Clear"
            >
              <X className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Compare Now
            </button>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Comparison Matrix</h2>
                <p className="text-xs text-slate-500">{picked.length} schools · side by side</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-auto p-6">
              <table className="w-full min-w-[520px] border-separate border-spacing-0 text-sm">
                <thead>
                  <tr>
                    <th className="sticky left-0 bg-white p-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">Metric</th>
                    {picked.map((s) => (
                      <th key={s.id} className="p-3 text-left text-sm font-semibold text-slate-900">{s.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <MatrixRow label="Admission Fee" values={picked.map((s) => inr(s.admissionFee))} />
                  <MatrixRow label="Term Fee" values={picked.map((s) => inr(s.termFee))} />
                  <MatrixRow label="Board" values={picked.map((s) => s.board)} />
                  <MatrixRow label="Teacher–Student Ratio" values={picked.map((s) => s.ratio)} />
                  <MatrixRow label="Distance" values={picked.map((s) => `${s.distanceKm} km`)} />
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MatrixRow({ label, values }: { label: string; values: string[] }) {
  return (
    <tr>
      <td className="sticky left-0 border-t border-slate-100 bg-white p-3 text-xs font-medium text-slate-500">{label}</td>
      {values.map((v, i) => (
        <td key={i} className="border-t border-slate-100 p-3 font-medium text-slate-900">{v}</td>
      ))}
    </tr>
  );
}