import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Plus, Star, X } from "lucide-react";
import { listSchools } from "@/lib/schools.functions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Search = { names: string[] };

const parseNames = (raw: unknown): string[] => {
  if (Array.isArray(raw)) return raw.map(String).filter(Boolean);
  if (typeof raw === "string") {
    const s = raw.trim();
    if (s.startsWith("[")) {
      try {
        const parsed = JSON.parse(s);
        if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
      } catch {
        /* fall through */
      }
    }
    return s.split(",").filter(Boolean);
  }
  return [];
};

export const Route = createFileRoute("/compare")({
  head: () => ({ meta: [{ title: "Compare schools — Go To School .com" }] }),
  validateSearch: (s: Record<string, unknown>): Search => ({ names: parseNames(s.names).slice(0, 4) }),
  component: CompareSchools,
});

const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

function CompareSchools() {
  const { names } = Route.useSearch();
  const navigate = useNavigate();
  const fetchSchools = useServerFn(listSchools);
  const { data: schools, isLoading } = useQuery({ queryKey: ["schools"], queryFn: () => fetchSchools() });

  // Always show at least 2 slots, at most 4. "" = empty slot awaiting a pick.
  const slots: string[] = [...names];
  while (slots.length < 2) slots.push("");

  const setSlots = (next: string[]) =>
    navigate({ to: "/compare", search: { names: next.slice(0, 4) } });

  const setSlot = (i: number, value: string) => {
    const next = [...slots];
    next[i] = value;
    setSlots(next);
  };

  const removeSlot = (i: number) => setSlots(slots.filter((_, idx) => idx !== i));
  const addSlot = () => setSlots([...slots, ""]);

  const byName = new Map((schools ?? []).map((s) => [s.name, s]));
  const selected = slots.map((n) => (n ? byName.get(n) ?? null : null));
  const filled = selected.filter(Boolean).length;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-5 py-6 sm:py-10">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to schools
        </Link>
        <h1 className="mt-4 text-2xl font-semibold text-foreground sm:text-3xl">Compare schools</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Compare 2 schools side by side, then add up to 4 in total.
        </p>

        {isLoading || !schools ? (
          <p className="mt-6 text-muted-foreground">Loading…</p>
        ) : (
          <>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="bg-muted/50 text-left align-top">
                  <tr>
                    <th className="w-40 p-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Metric
                    </th>
                    {slots.map((value, i) => (
                      <th key={i} className="p-3 font-normal">
                        <div className="flex items-start gap-1.5">
                          <Select value={value || undefined} onValueChange={(v) => setSlot(i, v)}>
                            <SelectTrigger className="h-9 min-w-[150px] text-sm">
                              <SelectValue placeholder={`Select school ${i + 1}`} />
                            </SelectTrigger>
                            <SelectContent className="max-h-72">
                              {schools.map((s) => (
                                <SelectItem
                                  key={s.name}
                                  value={s.name}
                                  disabled={slots.includes(s.name) && s.name !== value}
                                >
                                  {s.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {slots.length > 2 && (
                            <button
                              type="button"
                              onClick={() => removeSlot(i)}
                              aria-label="Remove column"
                              className="mt-1 rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </th>
                    ))}
                    {slots.length < 4 && (
                      <th className="w-20 p-3">
                        <button
                          type="button"
                          onClick={addSlot}
                          aria-label="Add school to compare"
                          className="inline-flex h-9 w-full items-center justify-center gap-1 rounded-lg border border-dashed border-border text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <Row label="Rating" pad={slots.length < 4} cells={selected.map((s) => s && (
                    <span className="inline-flex items-center gap-1"><Star className="h-3 w-3 fill-warning text-warning" />{s.avg_rating.toFixed(1)}</span>
                  ))} />
                  <Row label="Branches" pad={slots.length < 4} cells={selected.map((s) => s && `${s.branch_count}`)} />
                  <Row label="Locations" pad={slots.length < 4} cells={selected.map((s) => s && s.locations.join(", "))} />
                  <Row label="Syllabi" pad={slots.length < 4} cells={selected.map((s) => s && s.syllabi.join(" · "))} />
                  <Row label="Available seats" pad={slots.length < 4} cells={selected.map((s) => s && `${s.total_available_seats}`)} />
                  <Row label="Annual fee range" pad={slots.length < 4} cells={selected.map((s) => s && (
                    s.min_total_fee === s.max_total_fee ? inr(s.min_total_fee) : `${inr(s.min_total_fee)} – ${inr(s.max_total_fee)}`
                  ))} />
                  <Row
                    label="Open"
                    pad={slots.length < 4}
                    cells={selected.map((s) => s && (
                      <Link to="/schools/$name" params={{ name: s.name }} className="text-primary hover:underline">View →</Link>
                    ))}
                  />
                </tbody>
              </table>
            </div>

            {filled === 0 && (
              <p className="mt-4 text-sm text-muted-foreground">Choose schools from the dropdowns to start comparing.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Row({ label, cells, pad }: { label: string; cells: React.ReactNode[]; pad?: boolean }) {
  return (
    <tr>
      <td className="p-3 text-xs text-muted-foreground">{label}</td>
      {cells.map((c, i) => (
        <td key={i} className="p-3 align-top text-foreground">{c || <span className="text-muted-foreground/50">—</span>}</td>
      ))}
      {pad ? <td className="p-3" /> : null}
    </tr>
  );
}