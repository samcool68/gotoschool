import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const recordSchema = z.object({
  school_id: z.string().uuid().nullable().optional(),
  school_name: z.string().min(1),
  branch_location: z.string().nullable().optional(),
  grade: z.string().min(1),
  plan_months: z.number().int().min(1).max(12),
  amount: z.number().nonnegative(),
  breakdown: z.record(z.any()).optional(),
  payment_method: z.string().min(1),
});

export const recordPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => recordSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error, data: row } = await context.supabase
      .from("payments")
      .insert({
        user_id: context.userId,
        school_id: data.school_id ?? null,
        school_name: data.school_name,
        branch_location: data.branch_location ?? null,
        grade: data.grade,
        plan_months: data.plan_months,
        amount: data.amount,
        breakdown: data.breakdown ?? {},
        payment_method: data.payment_method,
        status: "paid",
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: row.id };
  });

export const listMyPayments = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("payments")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const adminListAll = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");

    const [payments, profiles] = await Promise.all([
      context.supabase.from("payments").select("*").order("created_at", { ascending: false }),
      context.supabase.from("profiles").select("id, email, full_name, avatar_url, phone, created_at").order("created_at", { ascending: false }),
    ]);
    if (payments.error) throw new Error(payments.error.message);
    if (profiles.error) throw new Error(profiles.error.message);
    return { payments: payments.data ?? [], parents: profiles.data ?? [] };
  });