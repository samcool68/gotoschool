import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { ArrowLeft, MapPin, Navigation, Star, Users, ChevronRight, LocateFixed } from "lucide-react";
import { useNearbySchools, sortResults, type SortKey } from "@/lib/use-nearby-schools";

const searchSchema = z.object({
  sort: fallback(z.string(), "distance").default("distance"),
});

export const Route = createFileRoute("/nearby")({
  validateSearch: zodValidator(searchSchema),
  head: () => ({
    meta: [
      { title: "Schools near me in Hyderabad — Go To School .com" },
      { name: "description", content: "See every school campus near your current location, sorted by distance, rating or fees." },
      { property: "og:title", content: "Schools near me in Hyderabad — Go To School .com" },
      { property: "og:description", content: "See every school campus near your current location, sorted by distance, rating or fees." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NearbyPage,
});

const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

const SORTS: { key: SortKey; label: string }[] = [
  { key: "distance", label: "Nearest first" },
  { key: "rating", label: "Rating: high to low" },
  { key: "price_low", label: "Fees: low to high" },
  { key: "price_high", label: "Fees: high to low" },
];

function NearbyPage() {
  const { sort } = Route.useSearch();
  const navigate = useNavigate({ from: "/nearby" });
  const { results, status, error, locate, isLoading } = useNearbySchools();
  const active = (SORTS.find((s) => s.key === sort)?.key ?? "distance") as SortKey;
  const list = sortResults(results, active);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-5 py-6 sm:py-10">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>

        <h1 className="mt-4 text-2xl font-semibold text-foreground sm:text-3xl">Schools near you</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {status === "ready" ? `${list.length} campuses sorted by your preference.` : "Enable location to see nearby campuses."}
        </p>

        {status !== "ready" ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border bg-card p-10 text-center">
            <LocateFixed className="mx-auto h-6 w-6 text-primary" />
            <p className="mt-3 text-sm text-muted-foreground">{error ?? "We need your location to measure distances."}</p>
            <button
              onClick={locate}
              disabled={status === "locating"}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60"
            >
              <Navigation className="h-4 w-4" />
              {status === "locating" ? "Finding you…" : "Use my current location"}
            </button>
          </div>
        ) : (
          <>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {SORTS.map((s) => (
                <button
                  key={s.key}
                  onClick={() => navigate({ search: { sort: s.key } })}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active === s.key
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:bg-muted/50"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {isLoading ? (
              <div className="mt-6 space-y-3">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-16 animate-pulse rounded-xl bg-muted" />
                ))}
              </div>
            ) : (
              <ul className="mt-6 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
                {list.map((b) => (
                  <li key={b.id}>
                    <Link
                      to="/schools/$name/branches/$branchId"
                      params={{ name: b.name, branchId: b.id }}
                      className="flex items-center gap-3 p-4 transition-colors hover:bg-muted/50"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h2 className="truncate text-sm font-semibold text-foreground">{b.name}</h2>
                          <span className="inline-flex items-center gap-1 rounded-full bg-warning/15 px-2 py-0.5 text-[11px] font-medium text-foreground">
                            <Star className="h-3 w-3 fill-warning text-warning" />
                            {b.rating.toFixed(1)}
                          </span>
                        </div>
                        <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3 shrink-0" /> {b.branch_location} · {b.syllabus_type} · {b.admissions_status}
                        </p>
                      </div>
                      <div className="shrink-0 text-right text-xs">
                        <span className="block font-semibold text-primary">{b.distance_km.toFixed(1)} km</span>
                        <span className="block text-muted-foreground">{inr(b.total_fee)}</span>
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          <Users className="h-3 w-3" /> {b.available_seats}
                        </span>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
