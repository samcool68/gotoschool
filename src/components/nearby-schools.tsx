import { Link } from "@tanstack/react-router";
import { MapPin, Navigation, Star, Users, ChevronRight, LocateFixed } from "lucide-react";
import { useNearbySchools } from "@/lib/use-nearby-schools";

const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export function NearbySchools() {
  const { results, status, error, locate, isLoading } = useNearbySchools();
  const top = results.slice(0, 5);

  return (
    <section className="mb-10">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
          <span className="text-primary"><Navigation className="h-4 w-4" /></span> Schools near you
        </h2>
        {status === "ready" && results.length > 0 ? (
          <button onClick={locate} className="text-xs font-medium text-muted-foreground hover:text-foreground">
            Refresh location
          </button>
        ) : null}
      </div>

      {status !== "ready" ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <LocateFixed className="mx-auto h-6 w-6 text-primary" />
          <p className="mt-3 text-sm text-muted-foreground">
            {error ?? "Share your location and we'll surface the closest campuses with seats available."}
          </p>
          <button
            onClick={locate}
            disabled={status === "locating"}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            <Navigation className="h-4 w-4" />
            {status === "locating" ? "Finding you…" : "Use my current location"}
          </button>
        </div>
      ) : isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : (
        <>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
            {top.map((b) => (
              <li key={b.id}>
                <Link
                  to="/schools/$name/branches/$branchId"
                  params={{ name: b.name, branchId: b.id }}
                  className="flex items-center gap-3 p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-sm font-semibold text-foreground">{b.name}</h3>
                      <span className="inline-flex items-center gap-1 rounded-full bg-warning/15 px-2 py-0.5 text-[11px] font-medium text-foreground">
                        <Star className="h-3 w-3 fill-warning text-warning" />
                        {b.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3 shrink-0" /> {b.branch_location} · {b.syllabus_type}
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
          {results.length > 5 ? (
            <Link
              to="/nearby"
              search={{ sort: "distance" }}
              className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-muted/50"
            >
              Show more options ({results.length - 5} more nearby)
            </Link>
          ) : null}
        </>
      )}
    </section>
  );
}
