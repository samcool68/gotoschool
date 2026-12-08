import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const BUCKET = "school-media";

async function signOne(path: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.storage.from(BUCKET).createSignedUrl(path, 60 * 60);
  if (error) return null;
  return data.signedUrl;
}

export type SignedMedia = {
  id: string;
  url: string;
  media_type: "image" | "video";
  caption: string | null;
  sort_order: number;
};

export const getSchoolMedia = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ school_id: z.string().uuid() }).parse(input))
  .handler(async ({ data }): Promise<SignedMedia[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("school_media")
      .select("id, url, media_type, caption, sort_order")
      .eq("school_id", data.school_id)
      .order("sort_order", { ascending: true });
    if (error) throw new Error(error.message);
    const out: SignedMedia[] = [];
    for (const r of rows ?? []) {
      const signed = await signOne(r.url);
      if (!signed) continue;
      out.push({
        id: r.id,
        url: signed,
        media_type: r.media_type as "image" | "video",
        caption: r.caption,
        sort_order: r.sort_order,
      });
    }
    return out;
  });