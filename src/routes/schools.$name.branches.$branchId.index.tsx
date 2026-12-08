import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ChevronRight, MapPin, GraduationCap } from "lucide-react";
import { getBranch } from "@/lib/schools.functions";
import { parseGrades } from "@/lib/grades";
import { getSchoolMedia } from "@/lib/media.functions";
import { HeroSlideshow } from "@/components/hero-slideshow";
import { getSchoolImages } from "@/lib/school-images";

export const Route = createFileRoute("/schools/$name/branches/$branchId/")({
  component: BranchGrades,
});

function BranchGrades() {
  const { name, branchId } = Route.useParams();
  const fetchBranch = useServerFn(getBranch);
  const fetchMedia = useServerFn(getSchoolMedia);
  const { data: branch, isLoading } = useQuery({
    queryKey: ["branch", branchId],
    queryFn: () => fetchBranch({ data: { id: branchId } }),
  });
  const { data: media } = useQuery({
    queryKey: ["schoolMedia", branchId],
    queryFn: () => fetchMedia({ data: { school_id: branchId } }),
    enabled: !!branch,
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-3xl px-5 py-6 sm:py-10">
        <Link
          to="/schools/$name"
          params={{ name }}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to branches
        </Link>
        {isLoading || !branch ? (
          <p className="mt-6 text-muted-foreground">Loading…</p>
        ) : branch.admissions_status === "Closed" ? (
          <>
            <div className="mt-4">
              <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">{branch.name}</h1>
              <p className="mt-1 inline-flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" /> {branch.branch_location} · {branch.syllabus_type}
              </p>
            </div>
            <div className="mt-8 rounded-2xl border border-border bg-card p-6 text-center shadow-[var(--shadow-card)]">
              <p className="text-sm font-semibold uppercase tracking-wide text-destructive">
                Admissions closed
              </p>
              <p className="mt-3 text-base text-foreground">
                Sorry, we will let you know if anything changes.
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Meanwhile, please explore other options available. Thank you.
              </p>
              <Link
                to="/schools/$name"
                params={{ name }}
                className="mt-6 inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Explore other branches
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="mt-4">
              <HeroSlideshow images={getSchoolImages(`${branch.name}-${branch.branch_location}`)}>
                <h1 className="text-2xl font-semibold drop-shadow-lg sm:text-3xl">{branch.name}</h1>
                <p className="mt-1 inline-flex items-center gap-1 text-sm">
                  <MapPin className="h-4 w-4" /> {branch.branch_location} · {branch.syllabus_type}
                </p>
              </HeroSlideshow>
              <p className="mt-4 text-sm font-medium text-foreground">
                {branch.available_seats} admission{branch.available_seats === 1 ? "" : "s"} remaining
                {branch.admissions_status === "Closing Soon" ? " · Closing soon" : ""}
              </p>
              {branch.description ? (
                <p className="mt-3 text-sm text-muted-foreground">{branch.description}</p>
              ) : null}
            </div>

            {media && media.length > 0 ? (
              <div className="mt-6">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Photos & videos</h2>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {media.map((m) => (
                    <div key={m.id} className="aspect-video overflow-hidden rounded-xl border border-border bg-muted">
                      {m.media_type === "video" ? (
                        <video src={m.url} className="h-full w-full object-cover" controls playsInline />
                      ) : (
                        <img src={m.url} alt={m.caption ?? ""} className="h-full w-full object-cover" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <h2 className="mt-8 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Select a grade
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {parseGrades(branch.grades_offered).map((g) => (
                <li key={g}>
                  <Link
                    to="/schools/$name/branches/$branchId/grades/$grade"
                    params={{ name, branchId, grade: g }}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card p-4 text-sm font-medium shadow-[var(--shadow-card)] transition-colors hover:bg-muted/50"
                  >
                    <span className="inline-flex items-center gap-2">
                      <GraduationCap className="h-4 w-4 text-primary" />
                      {g}
                    </span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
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