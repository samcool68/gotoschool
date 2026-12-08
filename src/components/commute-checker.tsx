import { useState } from "react";
import { MapPin, Search, CheckCircle2, Loader2 } from "lucide-react";

const MOCK_RESULT = { route: "Route 4B", transit: "35 mins" };

export function CommuteChecker() {
  const [value, setValue] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");

  const check = () => {
    if (!value.trim()) return;
    setState("loading");
    setTimeout(() => setState("done"), 700);
  };

  return (
    <div className="font-sans w-full max-w-md rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-slate-900 text-white">
          <MapPin className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-semibold text-slate-900">Commute & Transport</p>
          <p className="text-xs text-slate-500">Check if your area is on a bus route</p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={value}
            onChange={(e) => { setValue(e.target.value); setState("idle"); }}
            onKeyDown={(e) => e.key === "Enter" && check()}
            placeholder="Enter your locality (e.g., Kukatpally, Gachibowli)..."
            className="w-full rounded-full border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-900 focus:bg-white"
          />
        </div>
        <button
          type="button"
          onClick={check}
          disabled={state === "loading" || !value.trim()}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {state === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Check Route
        </button>
      </div>

      {state === "done" && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            Serviced by <strong className="font-semibold">{MOCK_RESULT.route}</strong> · Estimated Transit:{" "}
            <strong className="font-semibold">{MOCK_RESULT.transit}</strong>
          </span>
        </div>
      )}
    </div>
  );
}