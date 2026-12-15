// Owner saves: checks the passcode, then stores the content or a dish photo.
// The first passcode ever sent becomes the owner passcode. 5 wrong tries lock it for 15 minutes.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });
// Same hash as the app's offline mode
const hash = async (s: string) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("atavola:" + s)))]
    .map((b) => b.toString(16).padStart(2, "0")).join("");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  try {
    const { pin, content, photo, staffPin, mail } = await req.json();
    if (typeof pin !== "string" || pin.length < 6 || pin.length > 100) return json({ error: "At least 6 characters" }, 400);

    const h = await hash(pin);
    const { data: sec } = await db.from("owner_secret").select("pin_hash,fails,locked_until").eq("id", 1).maybeSingle();
    if (!sec) {
      const { error } = await db.from("owner_secret").insert({ id: 1, pin_hash: h });
      if (error) return json({ error: "Try again" }, 409);
    } else {
      if (sec.locked_until && new Date(sec.locked_until) > new Date()) return json({ error: "Too many tries. Wait 15 minutes." }, 429);
      if (sec.pin_hash !== h) {
        const fails = (sec.fails ?? 0) + 1;
        await db.from("owner_secret").update({
          fails: fails >= 5 ? 0 : fails,
          locked_until: fails >= 5 ? new Date(Date.now() + 15 * 60_000).toISOString() : null,
        }).eq("id", 1);
        return json({ error: "Wrong passcode" }, 401);
      }
      if (sec.fails) await db.from("owner_secret").update({ fails: 0, locked_until: null }).eq("id", 1);
    }

    if (staffPin !== undefined) { // owner sets or changes the staff passcode
      if (typeof staffPin !== "string" || staffPin.length < 4 || staffPin.length > 100) return json({ error: "Staff passcode: at least 4 characters" }, 400);
      const { error } = await db.from("staff_secret").upsert({ id: 1, pin_hash: await hash("staff:" + staffPin), fails: 0, locked_until: null });
      return error ? json({ error: "Could not save" }, 500) : json({ ok: true });
    }

    if (mail) { // email an offer (or count who agreed): the api function sends it
      const { data: k } = await db.from("settings").select("value").eq("key", "cron_key").single();
      const r = await fetch(Deno.env.get("SUPABASE_URL") + "/functions/v1/api", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...mail, op: "offer", key: k?.value }),
      });
      return json(await r.json().catch(() => ({ error: "Could not send" })), r.status);
    }

    if (photo) {
      const m = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(String(photo));
      if (!m) return json({ error: "That file is not a photo" }, 400);
      const bytes = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
      if (bytes.length > 2_000_000) return json({ error: "Photo too big" }, 400);
      const path = `dishes/${crypto.randomUUID()}.${m[1] === "jpeg" ? "jpg" : m[1]}`;
      const { error } = await db.storage.from("photos").upload(path, bytes, { contentType: `image/${m[1]}` });
      if (error) return json({ error: "Photo upload failed" }, 500);
      return json({ url: db.storage.from("photos").getPublicUrl(path).data.publicUrl });
    }

    if (content) {
      if (typeof content !== "object" || JSON.stringify(content).length > 500_000) return json({ error: "Too big" }, 400);
      const { error } = await db.from("content").upsert({ id: 1, value: content, updated_at: new Date().toISOString() });
      if (error) return json({ error: "Could not save" }, 500);
    }
    return json({ ok: true });
  } catch {
    return json({ error: "Could not save" }, 500);
  }
});
