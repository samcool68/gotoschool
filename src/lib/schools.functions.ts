import { createServerFn } from "@tanstack/react-start";

export type SchoolGroup = {
  name: string;
  branch_count: number;
  avg_rating: number;
  locations: string[];
  syllabi: string[];
  min_total_fee: number;
  max_total_fee: number;
  total_available_seats: number;
};

export const listSchools = createServerFn({ method: "GET" }).handler(async (): Promise<SchoolGroup[]> => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("schools")
    .select("name, branch_location, syllabus_type, rating, total_fee, available_seats");
  if (error) throw new Error(error.message);
  const groups = new Map<string, SchoolGroup & { _ratings: number[] }>();
  for (const r of data ?? []) {
    const g = groups.get(r.name) ?? {
      name: r.name,
      branch_count: 0,
      avg_rating: 0,
      locations: [],
      syllabi: [],
      min_total_fee: Number(r.total_fee),
      max_total_fee: Number(r.total_fee),
      total_available_seats: 0,
      _ratings: [],
    };
    g.branch_count += 1;
    g._ratings.push(Number(r.rating));
    if (!g.locations.includes(r.branch_location)) g.locations.push(r.branch_location);
    if (!g.syllabi.includes(r.syllabus_type)) g.syllabi.push(r.syllabus_type);
    g.min_total_fee = Math.min(g.min_total_fee, Number(r.total_fee));
    g.max_total_fee = Math.max(g.max_total_fee, Number(r.total_fee));
    g.total_available_seats += Number(r.available_seats);
    groups.set(r.name, g);
  }
  return [...groups.values()]
    .map(({ _ratings, ...g }) => ({
      ...g,
      avg_rating: _ratings.reduce((a, b) => a + b, 0) / _ratings.length,
    }))
    .sort((a, b) => b.avg_rating - a.avg_rating);
});

export const getSchoolBranches = createServerFn({ method: "GET" })
  .inputValidator((data: { name: string }) => data)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("schools")
      .select("*")
      .eq("name", data.name)
      .order("branch_location");
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const getBranch = createServerFn({ method: "GET" })
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("schools")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return row;
  });

export type NearbyBranch = {
  id: string;
  name: string;
  branch_location: string;
  syllabus_type: string;
  grades_offered: string;
  admissions_status: string;
  available_seats: number;
  rating: number;
  total_fee: number;
};

export const listBranchesForNearby = createServerFn({ method: "GET" }).handler(
  async (): Promise<NearbyBranch[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("schools")
      .select(
        "id, name, branch_location, syllabus_type, grades_offered, admissions_status, available_seats, rating, total_fee",
      );
    if (error) throw new Error(error.message);
    return (data ?? []).map((r) => ({
      ...r,
      rating: Number(r.rating),
      total_fee: Number(r.total_fee),
      available_seats: Number(r.available_seats),
    }));
  },
);