import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Calendar, Clock, MapPin, Users, Ticket, Sparkles } from "lucide-react";
import { getEventDetail } from "@/lib/events.functions";
import { supabase } from "@/integrations/supabase/client";
import { CheckoutDrawer } from "@/components/checkout-drawer";

export const Route = createFileRoute("/events/$eventId")({
  head: ({ params }) => ({
    meta: [
      { title: `Book event — ${params.eventId.slice(0, 6)}` },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: EventPage,
  errorComponent: ({ error }: { error: unknown }) => (
    <div className="mx-auto max-w-xl p-8 text-center text-sm text-muted-foreground">
      {error instanceof Error ? error.message : "Something went wrong"}
    </div>
  ),
  notFoundComponent: () => <div className="p-8 text-center">Event not found</div>,
});

const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

function EventPage() {
  const { eventId } = Route.useParams();
  const fetchEvent = useServerFn(getEventDetail);
  const q = useQuery({
    queryKey: ["event", eventId],
    queryFn: () => fetchEvent({ data: { id: eventId } }),
  });
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [liveBooked, setLiveBooked] = useState<Record<string, string[]>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Realtime: watch every slot in this event
  useEffect(() => {
    if (!q.data) return;
    const slotIds = q.data.slots.map((s: any) => s.id);
    const ch = supabase
      .channel(`event-${eventId}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "slots", filter: `event_id=eq.${eventId}` },
        (payload: any) => {
          setLiveBooked((prev) => ({ ...prev, [payload.new.id]: payload.new.booked_seats ?? [] }));
          if (payload.new.id === selectedSlotId) {
            setSelectedSeats((seats) => seats.filter((s) => !payload.new.booked_seats.includes(s)));
          }
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [q.data, eventId, selectedSlotId]);

  if (q.isLoading) {
    return <div className="mx-auto max-w-4xl animate-pulse p-8"><div className="h-64 rounded-2xl bg-muted" /></div>;
  }
  if (q.error || !q.data) throw notFound();

  const event = q.data;
  const slots = [...(event.slots ?? [])].sort(
    (a: any, b: any) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime(),
  );
  const selectedSlot = slots.find((s: any) => s.id === selectedSlotId);
  const bookedSeats: string[] = selectedSlot
    ? liveBooked[selectedSlot.id] ?? selectedSlot.booked_seats ?? []
    : [];
  const layout = selectedSlot?.layout ?? { rows: 6, cols: 8 };
  const typeLabel = { open_house: "Open house", exam: "Admission exam", tour: "Campus tour" }[event.type as "open_house" | "exam" | "tour"];

  function toggleSeat(seat: string) {
    if (bookedSeats.includes(seat)) return;
    setSelectedSeats((prev) =>
      prev.includes(seat) ? prev.filter((s) => s !== seat) : prev.length >= 8 ? prev : [...prev, seat],
    );
  }

  return (
    <div className="min-h-screen bg-background pb-32">
      <div
        className="relative h-56 w-full overflow-hidden bg-muted sm:h-72"
        style={{
          backgroundImage: event.cover_url ? `url(${event.cover_url})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <Link
          to="/"
          className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-foreground backdrop-blur"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Home
        </Link>
        <div className="absolute bottom-4 left-5 right-5 text-white">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide backdrop-blur">
            <Sparkles className="h-3 w-3" /> {typeLabel}
          </span>
          <h1 className="mt-2 text-2xl font-semibold sm:text-3xl">{event.title}</h1>
          <p className="mt-1 text-sm opacity-90">{event.schools?.name} · {event.schools?.branch_location}</p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-5 py-6">
        {event.description && (
          <p className="text-sm text-muted-foreground">{event.description}</p>
        )}

        <section className="mt-8">
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            <Calendar className="h-4 w-4" /> Choose a time slot
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {slots.map((s: any) => {
              const booked = (liveBooked[s.id] ?? s.booked_seats ?? []).length;
              const remaining = s.total_capacity - booked;
              const pct = remaining / s.total_capacity;
              const color =
                remaining === 0
                  ? "border-destructive/30 bg-destructive/10 text-destructive"
                  : pct < 0.3
                  ? "border-warning/40 bg-warning/10 text-foreground"
                  : "border-primary/30 bg-primary/5 text-foreground";
              const active = selectedSlotId === s.id;
              return (
                <button
                  key={s.id}
                  disabled={remaining === 0}
                  onClick={() => {
                    setSelectedSlotId(s.id);
                    setSelectedSeats([]);
                  }}
                  className={`animate-fade-in rounded-xl border-2 p-3 text-left transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                    active ? "border-primary bg-primary/10 ring-2 ring-primary/30" : color
                  }`}
                >
                  <p className="text-xs text-muted-foreground">
                    {new Date(s.start_time).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold">
                    <Clock className="h-3.5 w-3.5" />
                    {new Date(s.start_time).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                  <p className="mt-2 text-[11px] font-medium">
                    {remaining === 0 ? "Sold out" : `${remaining} of ${s.total_capacity} left`}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {selectedSlot && (
          <section className="mt-10 animate-fade-in">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              <Users className="h-4 w-4" /> Pick your seats
            </h2>
            <div className="mt-3 rounded-2xl border border-border bg-card p-5">
              <div className="mb-4 rounded-lg bg-gradient-to-b from-muted to-transparent py-2 text-center text-[10px] uppercase tracking-widest text-muted-foreground">
                Stage / Presenter
              </div>
              <div
                className="mx-auto grid gap-1.5"
                style={{ gridTemplateColumns: `repeat(${layout.cols}, minmax(0, 1fr))`, maxWidth: `${layout.cols * 36}px` }}
              >
                {Array.from({ length: layout.rows }).flatMap((_, r) =>
                  Array.from({ length: layout.cols }).map((__, c) => {
                    const label = `${String.fromCharCode(65 + r)}${c + 1}`;
                    const isBooked = bookedSeats.includes(label);
                    const isSelected = selectedSeats.includes(label);
                    return (
                      <button
                        key={label}
                        onClick={() => toggleSeat(label)}
                        disabled={isBooked}
                        className={`aspect-square rounded-md text-[9px] font-semibold transition-all ${
                          isBooked
                            ? "cursor-not-allowed bg-muted text-muted-foreground/50"
                            : isSelected
                            ? "animate-scale-in bg-primary text-primary-foreground shadow-md"
                            : "bg-primary/10 text-primary hover:bg-primary/25"
                        }`}
                        aria-label={`Seat ${label}${isBooked ? " (booked)" : ""}`}
                      >
                        {label}
                      </button>
                    );
                  }),
                )}
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-4 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-primary/20" /> Available</span>
                <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-primary" /> Selected</span>
                <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-muted" /> Booked</span>
              </div>
            </div>
          </section>
        )}
      </div>

      {selectedSeats.length > 0 && selectedSlot && (
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-background/95 p-4 shadow-lg backdrop-blur animate-slide-in-right">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
            <div>
              <p className="text-xs text-muted-foreground">{selectedSeats.length} seat{selectedSeats.length > 1 ? "s" : ""} · {selectedSeats.join(", ")}</p>
              <p className="text-lg font-semibold text-foreground">
                {inr(Number(event.base_price) * selectedSeats.length)}
              </p>
            </div>
            <button
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Ticket className="h-4 w-4" /> Proceed to pay
            </button>
          </div>
        </div>
      )}

      {drawerOpen && selectedSlot && (
        <CheckoutDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          onBooked={() => {
            setSelectedSeats([]);
            q.refetch();
          }}
          event={{
            id: event.id,
            title: event.title,
            school_name: event.schools?.name ?? "",
            base_price: Number(event.base_price),
            type: event.type,
          }}
          slot={{ id: selectedSlot.id, start_time: selectedSlot.start_time }}
          seats={selectedSeats}
        />
      )}
    </div>
  );
}