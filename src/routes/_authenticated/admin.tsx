import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ShieldAlert, Users, Receipt, School as SchoolIcon, Upload, Trash2, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { adminListAll } from "@/lib/payments.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — Go To School .com" }] }),
  component: AdminPage,
});

const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(n) || 0);

type Tab = "parents" | "payments" | "schools";

function AdminPage() {
  const { user, role, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("payments");

  useEffect(() => {
    if (!loading && (!user || role !== "admin")) {
      navigate({ to: "/auth", replace: true });
    }
  }, [user, role, loading, navigate]);

  const fetchAll = useServerFn(adminListAll);
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "all"],
    queryFn: () => fetchAll(),
    enabled: !!user && role === "admin",
  });

  if (loading || !user) {
    return <div className="p-10 text-center text-muted-foreground">Loading…</div>;
  }
  if (role !== "admin") {
    return (
      <div className="mx-auto max-w-md p-10 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
        <h1 className="mt-3 text-xl font-semibold">Admins only</h1>
        <p className="mt-1 text-sm text-muted-foreground">This account does not have admin privileges.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Parent view
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">{user.email}</span>
            <button
              onClick={() => signOut().then(() => navigate({ to: "/auth" }))}
              className="rounded-full border border-border px-3 py-1 text-xs font-medium hover:bg-muted/50"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-5 py-6">
        <h1 className="text-2xl font-semibold sm:text-3xl">Admin dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage schools, view parents, and track admission payments.</p>

        <div className="mt-5 inline-flex rounded-full border border-border bg-card p-1 text-sm">
          {([
            { id: "payments", icon: Receipt, label: "Payments" },
            { id: "parents", icon: Users, label: "Parents" },
            { id: "schools", icon: SchoolIcon, label: "Schools" },
          ] as { id: Tab; icon: typeof Users; label: string }[]).map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-medium transition-colors ${
                  active ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6">
          {isLoading ? (
            <p className="text-muted-foreground">Loading…</p>
          ) : tab === "payments" ? (
            <PaymentsTable payments={data?.payments ?? []} parents={data?.parents ?? []} />
          ) : tab === "parents" ? (
            <ParentsTable parents={data?.parents ?? []} payments={data?.payments ?? []} />
          ) : (
            <SchoolsAdmin />
          )}
        </div>
      </div>
    </div>
  );
}

function PaymentsTable({
  payments,
  parents,
}: {
  payments: any[];
  parents: any[];
}) {
  const byUser = useMemo(() => new Map(parents.map((p) => [p.id, p])), [parents]);
  if (!payments.length) {
    return <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">No payments yet.</p>;
  }
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
          <tr>
            <th className="px-4 py-3 text-left">Date</th>
            <th className="px-4 py-3 text-left">Parent</th>
            <th className="px-4 py-3 text-left">School / Branch</th>
            <th className="px-4 py-3 text-left">Grade</th>
            <th className="px-4 py-3 text-left">Plan</th>
            <th className="px-4 py-3 text-left">Method</th>
            <th className="px-4 py-3 text-right">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {payments.map((p) => {
            const parent = byUser.get(p.user_id);
            return (
              <tr key={p.id}>
                <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(p.created_at).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <div className="font-medium">{parent?.full_name ?? "—"}</div>
                  <div className="text-xs text-muted-foreground">{parent?.email ?? p.user_id}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium">{p.school_name}</div>
                  <div className="text-xs text-muted-foreground">{p.branch_location ?? "—"}</div>
                </td>
                <td className="px-4 py-3">{p.grade}</td>
                <td className="px-4 py-3">{p.plan_months === 1 ? "Full" : `${p.plan_months}m EMI`}</td>
                <td className="px-4 py-3 capitalize">{p.payment_method}</td>
                <td className="px-4 py-3 text-right font-semibold">{inr(p.amount)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ParentsTable({ parents, payments }: { parents: any[]; payments: any[] }) {
  const totals = useMemo(() => {
    const m = new Map<string, { count: number; total: number }>();
    for (const p of payments) {
      const t = m.get(p.user_id) ?? { count: 0, total: 0 };
      t.count += 1;
      t.total += Number(p.amount);
      m.set(p.user_id, t);
    }
    return m;
  }, [payments]);
  if (!parents.length) {
    return <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">No parent signups yet.</p>;
  }
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
          <tr>
            <th className="px-4 py-3 text-left">Name</th>
            <th className="px-4 py-3 text-left">Email</th>
            <th className="px-4 py-3 text-left">Phone</th>
            <th className="px-4 py-3 text-left">Joined</th>
            <th className="px-4 py-3 text-right">Payments</th>
            <th className="px-4 py-3 text-right">Total paid</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {parents.map((p) => {
            const t = totals.get(p.id) ?? { count: 0, total: 0 };
            return (
              <tr key={p.id}>
                <td className="px-4 py-3 font-medium">{p.full_name ?? "—"}</td>
                <td className="px-4 py-3">{p.email}</td>
                <td className="px-4 py-3">{p.phone ?? "—"}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {new Date(p.created_at).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-right">{t.count}</td>
                <td className="px-4 py-3 text-right font-semibold">{inr(t.total)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Schools admin (fees + media) ---------- */

function SchoolsAdmin() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data: schools, isLoading } = useQuery({
    queryKey: ["admin", "schools"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("schools")
        .select("id, name, branch_location, total_fee")
        .order("name")
        .limit(1000);
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return schools ?? [];
    return (schools ?? []).filter(
      (s) => s.name.toLowerCase().includes(q) || s.branch_location.toLowerCase().includes(q),
    );
  }, [schools, search]);

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      <div className="rounded-2xl border border-border bg-card">
        <div className="border-b border-border p-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search school or branch"
            className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="max-h-[60vh] overflow-y-auto">
          {isLoading ? (
            <p className="p-4 text-sm text-muted-foreground">Loading…</p>
          ) : (
            <ul className="divide-y divide-border">
              {filtered.slice(0, 200).map((s) => (
                <li key={s.id}>
                  <button
                    onClick={() => setSelectedId(s.id)}
                    className={`w-full text-left px-4 py-3 text-sm hover:bg-muted/40 ${
                      selectedId === s.id ? "bg-muted/50" : ""
                    }`}
                  >
                    <div className="font-medium">{s.name}</div>
                    <div className="text-xs text-muted-foreground">{s.branch_location} · {inr(Number(s.total_fee))}</div>
                  </button>
                </li>
              ))}
              {filtered.length > 200 ? (
                <li className="p-3 text-xs text-muted-foreground">Showing first 200 — refine search to narrow.</li>
              ) : null}
            </ul>
          )}
        </div>
      </div>
      <div>
        {selectedId ? (
          <SchoolEditor schoolId={selectedId} onChanged={() => qc.invalidateQueries({ queryKey: ["admin", "schools"] })} />
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
            Select a school from the list to edit fees and upload media.
          </div>
        )}
      </div>
    </div>
  );
}

const FEE_FIELDS: { key: string; label: string }[] = [
  { key: "academic_fee", label: "Academic tuition" },
  { key: "sports_fee", label: "Sports" },
  { key: "extracurricular_fee", label: "Extra-curricular" },
  { key: "transport_fee", label: "Transport" },
  { key: "trip_fee", label: "Trips" },
  { key: "available_seats", label: "Available seats" },
  { key: "rating", label: "Rating" },
];

function SchoolEditor({ schoolId, onChanged }: { schoolId: string; onChanged: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState<Record<string, any> | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const { data: school } = useQuery({
    queryKey: ["admin", "school", schoolId],
    queryFn: async () => {
      const { data, error } = await supabase.from("schools").select("*").eq("id", schoolId).single();
      if (error) throw new Error(error.message);
      return data;
    },
  });

  const { data: media, refetch: refetchMedia } = useQuery({
    queryKey: ["admin", "media", schoolId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("school_media")
        .select("*")
        .eq("school_id", schoolId)
        .order("sort_order");
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });

  useEffect(() => {
    if (school) setForm({ ...school });
    setMsg(null);
  }, [school]);

  if (!form) return <p className="text-muted-foreground">Loading…</p>;

  async function save() {
    if (!form) return;
    setSaving(true);
    setMsg(null);
    const totalFee = FEE_FIELDS.slice(0, 5).reduce((s, f) => s + Number(form[f.key] || 0), 0);
    const { error } = await supabase
      .from("schools")
      .update({
        academic_fee: Number(form.academic_fee),
        sports_fee: Number(form.sports_fee),
        extracurricular_fee: Number(form.extracurricular_fee),
        transport_fee: Number(form.transport_fee),
        trip_fee: Number(form.trip_fee),
        total_fee: totalFee,
        available_seats: Number(form.available_seats),
        rating: Number(form.rating),
        admissions_status: form.admissions_status,
        description: form.description ?? null,
      })
      .eq("id", schoolId);
    setSaving(false);
    if (error) {
      setMsg("Save failed: " + error.message);
      return;
    }
    setMsg("Saved.");
    onChanged();
    qc.invalidateQueries({ queryKey: ["schools"] });
    qc.invalidateQueries({ queryKey: ["branch", schoolId] });
  }

  async function handleUpload(files: FileList | null) {
    if (!files || !files.length) return;
    setMsg(null);
    for (const file of Array.from(files)) {
      const isVideo = file.type.startsWith("video/");
      const ext = file.name.split(".").pop() ?? "bin";
      const path = `${schoolId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const up = await supabase.storage.from("school-media").upload(path, file, {
        contentType: file.type,
        cacheControl: "3600",
      });
      if (up.error) {
        setMsg("Upload failed: " + up.error.message);
        continue;
      }
      const ins = await supabase.from("school_media").insert({
        school_id: schoolId,
        url: path,
        media_type: isVideo ? "video" : "image",
        sort_order: (media?.length ?? 0) + 1,
      });
      if (ins.error) {
        setMsg("Saving media row failed: " + ins.error.message);
      }
    }
    refetchMedia();
    qc.invalidateQueries({ queryKey: ["schoolMedia", schoolId] });
  }

  async function deleteMedia(id: string, path: string) {
    await supabase.storage.from("school-media").remove([path]);
    await supabase.from("school_media").delete().eq("id", id);
    refetchMedia();
    qc.invalidateQueries({ queryKey: ["schoolMedia", schoolId] });
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Editing</p>
            <h2 className="text-lg font-semibold">{school?.name} — {school?.branch_location}</h2>
          </div>
          {msg ? <span className="text-xs text-muted-foreground">{msg}</span> : null}
        </div>

        <label className="mt-4 block">
          <span className="text-xs font-medium text-muted-foreground">Description</span>
          <textarea
            rows={3}
            value={form.description ?? ""}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="mt-1 w-full rounded-lg border border-border bg-background p-2 text-sm outline-none focus:ring-2 focus:ring-primary"
            placeholder="Short blurb shown to parents"
          />
        </label>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {FEE_FIELDS.map((f) => (
            <label key={f.key} className="block">
              <span className="text-xs font-medium text-muted-foreground">{f.label}</span>
              <input
                type="number"
                value={form[f.key] ?? 0}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-background px-2 text-sm outline-none focus:ring-2 focus:ring-primary"
              />
            </label>
          ))}
          <label className="block">
            <span className="text-xs font-medium text-muted-foreground">Admissions status</span>
            <select
              value={form.admissions_status}
              onChange={(e) => setForm({ ...form, admissions_status: e.target.value })}
              className="mt-1 h-9 w-full rounded-lg border border-border bg-background px-2 text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              <option>Open</option>
              <option>Closing Soon</option>
              <option>Closed</option>
            </select>
          </label>
        </div>

        <button
          onClick={save}
          disabled={saving}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Photos & videos</p>
            <p className="text-sm text-muted-foreground">Visible to parents on this branch's page.</p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium hover:bg-muted/50">
            <Upload className="h-4 w-4" />
            Upload
            <input
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              onChange={(e) => handleUpload(e.target.files)}
            />
          </label>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {(media ?? []).map((m) => (
            <MediaThumb key={m.id} m={m} onDelete={() => deleteMedia(m.id, m.url)} />
          ))}
          {!media?.length ? (
            <p className="col-span-full rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              No media yet.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function MediaThumb({ m, onDelete }: { m: any; onDelete: () => void }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    supabase.storage
      .from("school-media")
      .createSignedUrl(m.url, 3600)
      .then(({ data }) => {
        if (!cancelled) setUrl(data?.signedUrl ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, [m.url]);
  return (
    <div className="group relative aspect-video overflow-hidden rounded-xl border border-border bg-muted">
      {url ? (
        m.media_type === "video" ? (
          <video src={url} className="h-full w-full object-cover" muted playsInline />
        ) : (
          <img src={url} alt="" className="h-full w-full object-cover" />
        )
      ) : null}
      <button
        onClick={onDelete}
        className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-destructive/90 px-2 py-1 text-xs font-medium text-destructive-foreground opacity-0 transition-opacity group-hover:opacity-100"
      >
        <Trash2 className="h-3 w-3" /> Delete
      </button>
    </div>
  );
}