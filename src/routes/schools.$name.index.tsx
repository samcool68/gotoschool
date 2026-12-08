import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Star, MapPin, Users, ChevronRight, Scale } from "lucide-react";
import { getSchoolBranches } from "@/lib/schools.functions";
import { HeroSlideshow } from "@/components/hero-slideshow";
import { getSchoolImages } from "@/lib/school-images";

export const Route = createFileRoute("/schools/$name/")({
  head: ({ params }) => ({
    meta: [
      { title: `${decodeURIComponent(params.name)} — Go To School .com` },
      { name: "description", content: `All branches, syllabi, seats and fees for ${decodeURIComponent(params.name)} in Hyderabad.` },
    ],
  }),
  component: SchoolDetail,
});

const statusColor: Record<string, string> = {
  Open: "bg-accent/15 text-accent-foreground border-accent/30",
  "Closing Soon": "bg-warning/15 text-foreground border-warning/40",
  Closed: "bg-muted text-muted-foreground border-border",
};

function SchoolDetail() {
  const { name } = Route.useParams();
  const fetchBranches = useServerFn(getSchoolBranches);
  const { data: branches, isLoading } = useQuery({
    queryKey: ["school-branches", name],
    queryFn: () => fetchBranches({ data: { name } }),
  });
  const images = getSchoolImages(name);
  const syllabi = Array.from(new Set((branches ?? []).map((b) => b.syllabus_type)));
  const locations = Array.from(new Set((branches ?? []).map((b) => b.branch_location)));

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-5 py-6 sm:py-10">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to schools
        </Link>

        <div className="mt-4">
          <HeroSlideshow images={images}>
            <h1 className="text-2xl font-semibold drop-shadow-lg sm:text-4xl">{name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
              {locations.length > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">
                  <MapPin className="h-3.5 w-3.5" />
                  {locations.length} location{locations.length === 1 ? "" : "s"}
                </span>
              ) : null}
              {syllabi.map((s) => (
                <span key={s} className="rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">
                  {s}
                </span>
              ))}
            </div>
          </HeroSlideshow>
        </div>

        {isLoading ? (
          <p className="mt-6 text-muted-foreground">Loading branches…</p>
        ) : !branches || branches.length === 0 ? (
          <p className="mt-6 text-muted-foreground">No branches found.</p>
        ) : (
          <>
            <div className="mt-6 flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {branches.length} {branches.length === 1 ? "branch" : "branches"} across Hyderabad
              </p>
              <Link
                to="/schools/$name/compare"
                params={{ name }}
                search={{ ids: [] }}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted/50"
              >
                <Scale className="h-3.5 w-3.5" /> Compare branches
              </Link>
            </div>

            <ul className="mt-6 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
              {branches.map((b) => (
                <li key={b.id}>
                  <Link
                    to="/schools/$name/branches/$branchId"
                    params={{ name, branchId: b.id }}
                    className="flex items-center gap-3 p-4 transition-colors hover:bg-muted/50"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-foreground">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          {b.branch_location}
                        </span>
                        <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-xs">{b.syllabus_type}</span>
                        <span className={`rounded-md border px-2 py-0.5 text-xs ${statusColor[b.admissions_status] ?? "border-border bg-muted"}`}>
                          {b.admissions_status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{b.grades_offered}</p>
                      <p className="mt-1 inline-flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" /> {b.available_seats} seats</span>
                        <span className="inline-flex items-center gap-1"><Star className="h-3 w-3 fill-warning text-warning" /> {Number(b.rating).toFixed(1)}</span>
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

