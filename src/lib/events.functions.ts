import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export type EventRow = {
  id: string;
  school_id: string;
  school_name: string;
  title: string;
  type: "open_house" | "exam" | "tour";
  description: string | null;
  event_date: string;
  city: string | null;
  base_price: number;
  cover_url: string | null;
  total_capacity: number;
  total_booked: number;
  next_slot_time: string | null;
};

export const listEvents = createServerFn({ method: "GET" }).handler(async (): Promise<EventRow[]> => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("events")
    .select("id, school_id, title, type, description, event_date, city, base_price, cover_url, schools(name), slots(total_capacity, booked_seats, start_time)")
    .order("event_date", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map((e: any) => {
    const slots = e.slots ?? [];
    const total_capacity = slots.reduce((a: number, s: any) => a + (s.total_capacity ?? 0), 0);
    const total_booked = slots.reduce((a: number, s: any) => a + (s.booked_seats?.length ?? 0), 0);
    const upcoming = slots
      .map((s: any) => s.start_time)
      .filter((t: string) => new Date(t) > new Date())
      .sort();
    return {
      id: e.id,
      school_id: e.school_id,
      school_name: e.schools?.name ?? "",
      title: e.title,
      type: e.type,
      description: e.description,
      event_date: e.event_date,
      city: e.city,
      base_price: Number(e.base_price),
      cover_url: e.cover_url,
      total_capacity,
      total_booked,
      next_slot_time: upcoming[0] ?? null,
    };
  });
});

export const getEventDetail = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: e, error } = await supabaseAdmin
      .from("events")
      .select("*, schools(id, name, branch_location, hero_image_url), slots(id, start_time, total_capacity, layout, booked_seats)")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!e) throw new Error("Event not found");
    return e as any;
  });

export const getSlot = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: s, error } = await supabaseAdmin
      .from("slots")
      .select("id, start_time, total_capacity, layout, booked_seats, event_id")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return s;
  });

const bookingSchema = z.object({
  slot_id: z.string().uuid(),
  seats: z.array(z.string().min(1).max(8)).min(1).max(8),
  amount: z.number().nonnegative(),
  add_ons: z.record(z.any()).optional(),
});

export const createBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => bookingSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase.rpc("reserve_seats", {
      _slot_id: data.slot_id,
      _seats: data.seats,
      _amount: data.amount,
      _add_ons: data.add_ons ?? {},
    });
    if (error) throw new Error(error.message);
    const row = Array.isArray(rows) ? rows[0] : rows;
    return { bookingId: row.booking_id as string, qrPayload: row.qr_payload as string };
  });