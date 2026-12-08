import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Check, Star } from "lucide-react";
import { getSchoolBranches } from "@/lib/schools.functions";

type Search = { ids: string[] };

export const Route = createFileRoute("/schools/$name/compare")({
  head: ({ params }) => ({
    meta: [{ title: `Compare branches — ${decodeURIComponent(params.name)}` }],
  }),
  validateSearch: (s: Record<string, unknown>): Search => ({
    ids: typeof s.ids === "string"
      ? (s.ids as string).split(",").filter(Boolean)
      : Array.isArray(s.ids) ? (s.ids as string[]) : [],
  }),
  component: CompareBranches,
});

const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

function CompareBranches() {
  const { name } = Route.useParams();
  const { ids } = Route.useSearch();
  const navigate = useNavigate();
  const fetchBranches = useServerFn(getSchoolBranches);
  const { data: branches, isLoading } = useQuery({
    queryKey: ["school-branches", name],
    queryFn: () => fetchBranches({ data: { name } }),
  });

  const toggle = (id: string) => {
    const set = new Set(ids);
    set.has(id) ? set.delete(id) : set.add(id);
    navigate({ to: "/schools/$name/compare", params: { name }, search: { ids: Array.from(set).slice(0, 4) } });
  };

  const selected = (branches ?? []).filter((b) => ids.includes(b.id));

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-5 py-6 sm:py-10">
        <Link to="/schools/$name" params={{ name }} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to {name}
        </Link>
        <h1 className="mt-4 text-2xl font-semibold text-foreground sm:text-3xl">Compare branches</h1>
        <p className="mt-1 text-sm text-muted-foreground">Pick up to 4 branches of {name} to compare.</p>

        {isLoading || !branches ? (
          <p className="mt-6 text-muted-foreground">Loading…</p>
        ) : (
          <>
            <ul className="mt-5 flex flex-wrap gap-2">
              {branches.map((b) => {
                const active = ids.includes(b.id);
                return (
                  <li key={b.id}>
                    <button
                      type="button"
                      onClick={() => toggle(b.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                        active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted/50"
                      }`}
                    >
                      {active ? <Check className="h-3 w-3" /> : null}
                      {b.branch_location}
                    </button>
                  </li>
                );
              })}
            </ul>

            {selected.length === 0 ? (
              <p className="mt-8 text-sm text-muted-foreground">Select branches above to start comparing.</p>
            ) : (
              <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
                <table className="w-full min-w-[640px] text-sm">
                  <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th className="p-3 font-medium">Metric</th>
                      {selected.map((b) => (
                        <th key={b.id} className="p-3 font-semibold text-foreground">{b.branch_location}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <Row label="Syllabus" cells={selected.map((b) => b.syllabus_type)} />
                    <Row label="Grades offered" cells={selected.map((b) => b.grades_offered)} />
                    <Row label="Admissions" cells={selected.map((b) => b.admissions_status)} />
                    <Row label="Seats available" cells={selected.map((b) => `${b.available_seats}`)} />
                    <Row label="Rating" cells={selected.map((b) => (
                      <span className="inline-flex items-center gap-1"><Star className="h-3 w-3 fill-warning text-warning" />{Number(b.rating).toFixed(1)}</span>
                    ))} />
                    <Row label="Academic tuition" cells={selected.map((b) => inr(Number(b.academic_fee)))} />
                    <Row label="Sports" cells={selected.map((b) => inr(Number(b.sports_fee)))} />
                    <Row label="Extra-curricular" cells={selected.map((b) => inr(Number(b.extracurricular_fee)))} />
                    <Row label="Transport" cells={selected.map((b) => inr(Number(b.transport_fee)))} />
                    <Row label="Trips" cells={selected.map((b) => inr(Number(b.trip_fee)))} />
                    <Row label="Annual total" cells={selected.map((b) => inr(Number(b.total_fee)))} />
                    <tr>
                      <td className="p-3 text-xs text-muted-foreground">Open</td>
                      {selected.map((b) => (
                        <td key={b.id} className="p-3">
                          <Link to="/schools/$name/branches/$branchId" params={{ name, branchId: b.id }} className="text-primary hover:underline">View →</Link>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Row({ label, cells }: { label: string; cells: React.ReactNode[] }) {
  return (
    <tr>
      <td className="p-3 text-xs text-muted-foreground">{label}</td>
      {cells.map((c, i) => (
        <td key={i} className="p-3 align-top text-foreground">{c}</td>
      ))}
    </tr>
  );
}