import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Search, GraduationCap, MapPin, Star, Users, Scale, LogIn, Shield, LogOut,
  Calendar, Sparkles, Ticket, ChevronRight, ChevronLeft, Flame, X,
  Building2, Award, ArrowRight, Navigation,
} from "lucide-react";
import { listSchools } from "@/lib/schools.functions";
import { listEvents, type EventRow } from "@/lib/events.functions";
import { useAuth } from "@/lib/auth-context";
import { NearbySchools } from "@/components/nearby-schools";
import { getSchoolImages } from "@/lib/school-images";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Go To School .com — Find schools in Hyderabad" },
      { name: "description", content: "Discover 500+ schools across Hyderabad. Compare branches, syllabi, seats, and transparent fee breakdowns before you apply." },
      { property: "og:title", content: "Go To School .com — Find schools in Hyderabad" },
      { property: "og:description", content: "Discover 500+ schools across Hyderabad. Compare branches, syllabi, seats, and transparent fee breakdowns before you apply." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

/* ---------- Scroll-reveal wrapper ---------- */
function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={`${className} transition-all duration-700 ease-out ${shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ---------- Sticky glass nav (appears on scroll) ---------- */
function StickyNav() {
  const { user, role, signOut } = useAuth();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 340);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-full opacity-0"
      }`}
    >
      <div className="mx-auto max-w-6xl px-5 py-2.5">
        <div className="flex items-center justify-between rounded-2xl border border-border bg-card/85 px-4 py-2 shadow-[var(--shadow-card)] backdrop-blur-md">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary text-primary-foreground">
              <GraduationCap className="h-4 w-4" />
            </span>
            Go To School .com
          </div>
          <div className="flex items-center gap-2 text-xs font-medium">
            <Link to="/nearby" search={{ sort: "distance" }} className="hidden rounded-full px-3 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex">
              Nearby
            </Link>
            <Link to="/compare" search={{ names: [] }} className="hidden rounded-full px-3 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex">
              Compare
            </Link>
            {role === "admin" ? (
              <Link to="/admin" className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 font-semibold text-primary hover:bg-primary/20">
                <Shield className="h-3.5 w-3.5" /> Admin
              </Link>
            ) : null}
            {user ? (
              <button onClick={() => signOut()} className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 font-semibold text-foreground hover:bg-muted">
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            ) : (
              <button onClick={() => navigate({ to: "/auth" })} className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 font-semibold text-primary-foreground hover:bg-primary/90">
                <LogIn className="h-3.5 w-3.5" /> Sign in
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Scarcity badge for events ---------- */
function badgeFor(e: EventRow): { label: string; tone: "hot" | "warn" | "ok" | "gone" } {
  const remaining = e.total_capacity - e.total_booked;
  if (remaining <= 0) return { label: "Sold out", tone: "gone" };
  const daysAway = Math.round((new Date(e.event_date).getTime() - Date.now()) / 86400000);
  if (daysAway <= 2) return { label: "Closing soon", tone: "hot" };
  if (remaining <= 5) return { label: `${remaining} seats left`, tone: "warn" };
  const pct = remaining / (e.total_capacity || 1);
  if (pct < 0.3) return { label: "Filling fast", tone: "warn" };
  return { label: `${remaining} seats`, tone: "ok" };
}

const BADGE_STYLES: Record<string, string> = {
  gone: "bg-muted/90 text-muted-foreground backdrop-blur",
  hot: "bg-destructive text-destructive-foreground",
  warn: "bg-warning text-foreground",
  ok: "bg-card/90 text-primary backdrop-blur",
};

/* ---------- Event carousel with arrows ---------- */
function EventCarousel({ title, icon, events, accent }: { title: string; icon: ReactNode; events: EventRow[]; accent?: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  const scrollBy = (dir: number) => scroller.current?.scrollBy({ left: dir * 292, behavior: "smooth" });
  if (!events.length) return null;
  return (
    <Reveal className="mb-12">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <span className={`grid h-8 w-8 place-items-center rounded-xl text-sm ${accent ?? "bg-primary/10 text-primary"}`}>{icon}</span>
          <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">{title}</h2>
          <span className="hidden text-xs text-muted-foreground sm:inline">· {events.length} available</span>
        </div>
        {events.length > 2 ? (
          <div className="flex gap-1.5">
            <button
              onClick={() => scrollBy(-1)}
              aria-label="Scroll left"
              className="grid h-8 w-8 place-items-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => scrollBy(1)}
              aria-label="Scroll right"
              className="grid h-8 w-8 place-items-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </div>
      <div ref={scroller} className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {events.map((e) => {
          const badge = badgeFor(e);
          const date = new Date(e.event_date);
          return (
            <Link
              key={e.id}
              to="/events/$eventId"
              params={{ eventId: e.id }}
              className="group relative w-64 shrink-0 snap-start overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[var(--shadow-lift)]"
            >
              <div className="relative h-32 overflow-hidden">
                {e.cover_url ? (
                  <img
                    src={e.cover_url}
                    alt={e.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                ) : (
                  <div className="h-full w-full" style={{ background: "var(--gradient-hero)" }} />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <span className={`absolute right-2 top-2 inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide shadow-sm ${BADGE_STYLES[badge.tone]}`}>
                  {badge.tone === "hot" ? <Flame className="h-2.5 w-2.5" /> : null}
                  {badge.label}
                </span>
                <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
                  <Calendar className="h-2.5 w-2.5" />
                  {date.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                </span>
              </div>
              <div className="p-3.5">
                <p className="truncate text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{e.school_name}</p>
                <h3 className="mt-0.5 truncate text-sm font-bold text-foreground transition-colors group-hover:text-primary">{e.title}</h3>
                <div className="mt-2.5 flex items-center justify-between">
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${e.base_price === 0 ? "bg-accent-soft text-accent-foreground" : "bg-primary/10 text-primary"}`}>
                    {e.base_price === 0 ? "FREE ENTRY" : inr(e.base_price)}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-muted-foreground transition-colors group-hover:text-primary">
                    Book <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </Reveal>
  );
}

/* ---------- School list row card ---------- */
function SchoolRow({ s, delay }: { s: { name: string; branch_count: number; avg_rating: number; locations: string[]; syllabi: string[]; min_total_fee: number; max_total_fee: number; total_available_seats: number }; delay: number }) {
  const thumb = getSchoolImages(s.name)[0];
  return (
    <Reveal delay={delay}>
      <Link
        to="/schools/$name"
        params={{ name: s.name }}
        className="group flex items-center gap-4 border-b border-border p-4 transition-colors last:border-0 hover:bg-muted/40"
      >
        <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-muted shadow-[var(--shadow-soft)] sm:h-20 sm:w-32">
          <img
            src={thumb}
            alt={s.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-semibold text-foreground transition-colors group-hover:text-primary sm:text-base">{s.name}</h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-warning/15 px-2 py-0.5 text-xs font-semibold text-foreground">
              <Star className="h-3 w-3 fill-warning text-warning" />
              {s.avg_rating.toFixed(1)}
            </span>
          </div>
          <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
            <MapPin className="h-3 w-3 shrink-0" />
            {s.branch_count} {s.branch_count === 1 ? "branch" : "branches"} · {s.locations.slice(0, 3).join(", ")}
            {s.locations.length > 3 ? ` +${s.locations.length - 3}` : ""}
          </p>
          <div className="mt-1.5 hidden flex-wrap gap-1 sm:flex">
            {s.syllabi.slice(0, 4).map((sy) => (
              <span key={sy} className="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-secondary-foreground">
                {sy}
              </span>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1 text-xs">
          <span className="font-bold text-foreground">
            {inr(s.min_total_fee)}
            {s.min_total_fee !== s.max_total_fee ? ` – ${inr(s.max_total_fee)}` : ""}
          </span>
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Users className="h-3 w-3" /> {s.total_available_seats} seats
          </span>
          <span className="mt-1 inline-flex items-center gap-0.5 text-[11px] font-bold text-primary opacity-0 transition-all group-hover:opacity-100">
            View branches <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </Link>
    </Reveal>
  );
}

function Index() {
  const fetchSchools = useServerFn(listSchools);
  const fetchEvents = useServerFn(listEvents);
  const { user, role, signOut } = useAuth();
  const navigate = useNavigate();
  const { data: schools, isLoading } = useQuery({ queryKey: ["schools"], queryFn: () => fetchSchools() });
  const { data: events } = useQuery({ queryKey: ["events"], queryFn: () => fetchEvents() });

  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [city, setCity] = useState<string>("All cities");
  const [syllabus, setSyllabus] = useState<string>("All");

  const cities = useMemo(() => {
    const set = new Set<string>();
    (events ?? []).forEach((e) => e.city && set.add(e.city));
    return ["All cities", ...set];
  }, [events]);

  const allSyllabi = useMemo(() => {
    const set = new Set<string>();
    (schools ?? []).forEach((s) => s.syllabi.forEach((sy) => set.add(sy)));
    return ["All", ...[...set].sort()];
  }, [schools]);

  const stats = useMemo(() => {
    const list = schools ?? [];
    const branches = list.reduce((a, s) => a + s.branch_count, 0);
    const seats = list.reduce((a, s) => a + s.total_available_seats, 0);
    const areas = new Set<string>();
    list.forEach((s) => s.locations.forEach((l) => areas.add(l)));
    const rated = list.filter((s) => s.avg_rating > 0);
    const avg = rated.length ? rated.reduce((a, s) => a + s.avg_rating, 0) / rated.length : 0;
    return { schools: list.length, branches, seats, areas: areas.size, avg };
  }, [schools]);

  const cityEvents = useMemo(
    () => (events ?? []).filter((e) => city === "All cities" || e.city === city),
    [events, city],
  );
  const openHouses = cityEvents.filter((e) => e.type === "open_house");
  const exams = cityEvents.filter((e) => e.type === "exam");
  const tours = cityEvents.filter((e) => e.type === "tour");

  const filtered = useMemo(() => {
    let list = schools ?? [];
    if (syllabus !== "All") list = list.filter((s) => s.syllabi.includes(syllabus));
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (s) => s.name.toLowerCase().includes(q) || s.locations.some((l) => l.toLowerCase().includes(q)),
    );
  }, [schools, query, syllabus]);

  const suggestions = useMemo(() => filtered.slice(0, 6), [filtered]);

  const pickSuggestion = (name: string) => {
    setSearchOpen(false);
    setQuery("");
    navigate({ to: "/schools/$name", params: { name } });
  };

  return (
    <div className="min-h-screen bg-background">
      <StickyNav />

      <header className="relative overflow-hidden text-primary-foreground" style={{ background: "var(--gradient-hero)" }}>
        {/* Ambient orbs */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 animate-[float_9s_ease-in-out_infinite] rounded-full bg-accent/25 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 top-32 h-72 w-72 animate-[float_11s_ease-in-out_infinite_reverse] rounded-full bg-primary-glow/40 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-56 w-56 rounded-full bg-white/5 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-8 sm:pb-16 sm:pt-12">
          <div className="flex items-center justify-between gap-2 text-sm font-medium">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/15 backdrop-blur">
                <GraduationCap className="h-5 w-5" />
              </span>
              <span className="font-bold tracking-tight">Go To School .com</span>
            </div>
            <div className="flex items-center gap-2">
              {role === "admin" ? (
                <Link to="/admin" className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur transition-colors hover:bg-white/25">
                  <Shield className="h-3.5 w-3.5" /> Admin
                </Link>
              ) : null}
              {user ? (
                <button onClick={() => signOut()} className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur transition-colors hover:bg-white/25">
                  <LogOut className="h-3.5 w-3.5" /> Sign out
                </button>
              ) : (
                <button onClick={() => navigate({ to: "/auth" })} className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur transition-colors hover:bg-white/25">
                  <LogIn className="h-3.5 w-3.5" /> Sign in
                </button>
              )}
            </div>
          </div>

          <div className="mt-8 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider backdrop-blur">
              <Sparkles className="h-3 w-3 text-warning" /> Admissions 2026–27 now open
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl">
              Find the right school.
              <br />
              <span className="text-gradient-hero">Book it in minutes.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm opacity-90 sm:text-base">
              Compare {stats.branches || "500"}+ branches, tour campuses, reserve exam seats and pay fees — all in one place, with zero guesswork.
            </p>
          </div>

          {/* Search with live suggestions */}
          <div className="relative mt-7 max-w-xl">
            <div className="flex h-13 items-center rounded-2xl bg-card shadow-[var(--shadow-card)] ring-1 ring-transparent transition-all focus-within:ring-2 focus-within:ring-accent">
              <Search className="pointer-events-none ml-4 h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
                placeholder="Search 500+ schools — name, area or syllabus"
                className="h-13 w-full bg-transparent px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
              {query ? (
                <button onClick={() => setQuery("")} aria-label="Clear search" className="mr-3 grid h-6 w-6 place-items-center rounded-full bg-muted text-muted-foreground hover:text-foreground">
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
            {searchOpen && query.trim() ? (
              suggestions.length ? (
                <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-border bg-popover shadow-[var(--shadow-lift)]">
                  <p className="border-b border-border px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {filtered.length} match{filtered.length === 1 ? "" : "es"}
                  </p>
                  {suggestions.map((s) => (
                    <button
                      key={s.name}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        pickSuggestion(s.name);
                      }}
                      className="flex w-full items-center gap-3 border-b border-border px-4 py-2.5 text-left transition-colors last:border-0 hover:bg-muted/60"
                    >
                      <Building2 className="h-4 w-4 shrink-0 text-primary" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-foreground">{s.name}</span>
                        <span className="block truncate text-[11px] text-muted-foreground">
                          {s.locations.slice(0, 2).join(", ")} · {s.syllabi.join(", ")}
                        </span>
                      </span>
                      <Star className="h-3 w-3 shrink-0 fill-warning text-warning" />
                      <span className="text-xs font-semibold text-foreground">{s.avg_rating.toFixed(1)}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="absolute inset-x-0 top-full z-30 mt-2 rounded-2xl border border-border bg-popover px-4 py-3 text-sm text-muted-foreground shadow-[var(--shadow-lift)]">
                  No schools match "{query}".
                </div>
              )
            ) : null}
          </div>

          {/* Quick stats */}
          <div className="mt-7 flex flex-wrap gap-2.5">
            {[
              { icon: <Building2 className="h-3.5 w-3.5" />, label: `${stats.schools || "—"} schools` },
              { icon: <GraduationCap className="h-3.5 w-3.5" />, label: `${stats.branches || "—"} branches` },
              { icon: <MapPin className="h-3.5 w-3.5" />, label: `${stats.areas || "—"} areas` },
              { icon: <Users className="h-3.5 w-3.5" />, label: `${stats.seats || "—"} seats open` },
              stats.avg ? { icon: <Award className="h-3.5 w-3.5" />, label: `${stats.avg.toFixed(1)} avg rating` } : null,
            ]
              .filter(Boolean)
              .map((s, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold backdrop-blur transition-colors hover:bg-white/20"
                >
                  {s!.icon} {s!.label}
                </span>
              ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:py-12">
        {/* City + syllabus filters */}
        <Reveal className="mb-8 space-y-2.5">
          {cities.length > 1 ? (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
              {cities.map((c) => (
                <button
                  key={c}
                  onClick={() => setCity(c)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                    city === c
                      ? "border-primary bg-primary text-primary-foreground shadow-[var(--shadow-soft)]"
                      : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-muted/50"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          ) : null}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <GraduationCap className="h-4 w-4 shrink-0 text-muted-foreground" />
            {allSyllabi.map((sy) => (
              <button
                key={sy}
                onClick={() => setSyllabus(sy)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                  syllabus === sy
                    ? "border-accent bg-accent text-accent-foreground shadow-[var(--shadow-soft)]"
                    : "border-border bg-card text-foreground hover:border-accent/50 hover:bg-muted/50"
                }`}
              >
                {sy === "All" ? "All syllabi" : sy}
              </button>
            ))}
          </div>
        </Reveal>

        <EventCarousel title="Featured Campus Open Houses" icon={<Sparkles className="h-4 w-4" />} events={openHouses} />
        <EventCarousel title="Upcoming Admission Test Slots" icon={<Ticket className="h-4 w-4" />} events={exams} accent="bg-destructive/10 text-destructive" />
        <EventCarousel title="Live Physical Tours This Weekend" icon={<Calendar className="h-4 w-4" />} events={tours} accent="bg-accent-soft text-accent-foreground" />

        <NearbySchools />

        {/* School directory */}
        <Reveal className="mb-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {query ? "Matching schools" : syllabus !== "All" ? `${syllabus} schools` : "Popular K-12 Institutions"}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Tap a school to see every branch, grade and fee in detail.</p>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Link
                to="/compare"
                search={{ names: [] }}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-all hover:border-primary hover:text-primary"
              >
                <Scale className="h-3.5 w-3.5" /> Compare schools
              </Link>
              <span className="text-xs text-muted-foreground">
                {filtered.length} {filtered.length === 1 ? "school" : "schools"}
              </span>
            </div>
          </div>
        </Reveal>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
            <Search className="mx-auto h-6 w-6 text-primary" />
            <p className="mt-3 text-sm font-medium text-foreground">No schools match "{query}"</p>
            <p className="mt-1 text-xs text-muted-foreground">Try a different name, area or clear the syllabus filter.</p>
            <button
              onClick={() => {
                setQuery("");
                setSyllabus("All");
              }}
              className="mt-4 inline-flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
            {filtered.map((s, i) => (
              <SchoolRow key={s.name} s={s} delay={Math.min(i * 40, 320)} />
            ))}
          </div>
        )}

        <Reveal className="mt-10">
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-border bg-gradient-to-br from-secondary to-card p-8 text-center">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-accent text-accent-foreground">
              <Navigation className="h-5 w-5" />
            </span>
            <h3 className="text-lg font-bold text-foreground">Not sure where to start?</h3>
            <p className="max-w-sm text-sm text-muted-foreground">
              Let us find campuses closest to your home, sorted by distance, rating and fees.
            </p>
            <Link
              to="/nearby"
              search={{ sort: "distance" }}
              className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:bg-primary/90"
            >
              Find schools near me <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </main>
    </div>
  );
}
