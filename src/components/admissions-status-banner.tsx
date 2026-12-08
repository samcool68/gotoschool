import { CalendarClock, AlertCircle } from "lucide-react";

type Props =
  | { state: "active"; cycle?: string; deadline?: string; onApply?: () => void }
  | { state: "waitlist"; grades?: string };

export function AdmissionsStatusBanner(props: Props = { state: "active", cycle: "Cycle 1", deadline: "Nov 15", onApply: () => {} }) {
  if (props.state === "active") {
    const { cycle = "Cycle 1", deadline = "Nov 15", onApply } = props;
    return (
      <div className="font-sans flex flex-col items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-emerald-100/60 p-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <span className="relative mt-1 flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" />
          </span>
          <div>
            <p className="text-sm font-semibold text-emerald-900">Admissions Open for 2026–27</p>
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-emerald-800/80">
              <CalendarClock className="h-3.5 w-3.5" /> {cycle} Ends {deadline}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onApply}
          className="w-full rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 sm:w-auto"
        >
          Apply Now
        </button>
      </div>
    );
  }

  const { grades = "Grade 1 – 5" } = props;
  return (
    <div className="font-sans flex items-center gap-3 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-100/60 p-4">
      <span className="grid h-9 w-9 place-items-center rounded-full bg-amber-500 text-white">
        <AlertCircle className="h-4 w-4" />
      </span>
      <div>
        <p className="text-sm font-semibold text-amber-900">Waitlist Only</p>
        <p className="mt-0.5 text-xs text-amber-800/80">Currently accepting waitlist entries for {grades}</p>
      </div>
    </div>
  );
}