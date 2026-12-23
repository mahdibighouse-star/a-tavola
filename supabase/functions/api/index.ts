// A Tavola API: customers place and follow orders, staff move them through the kitchen.
// Prices, the promo code and points are always worked out here, never trusted from the phone.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });
const sha = async (s: string) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("atavola:" + s)))]
    .map((b) => b.toString(16).padStart(2, "0")).join("");
const str = (v: unknown, n: number) => String(v ?? "").replace(/[<>"`]/g, "").trim().slice(0, n);
const r2 = (n: number) => Math.round(n * 100) / 100;
const APP = "https://a-tavola-nu.vercel.app";
const FN = Deno.env.get("SUPABASE_URL") + "/functions/v1/api";
class Say extends Error {} // an error whose message is safe to show the customer
const h = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const okEmail = (e: string) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(e);

async function setting(k: string) {
  const { data } = await db.from("settings").select("value").eq("key", k).maybeSingle();
  return data?.value ?? "";
}
// Branded email: owner and customer text always escaped. Footer names the company that sells (from Truck details).
async function page(title: string, body: string, unsub?: string) {
  const s = (await content()).raw.seller ?? {};
  const co = [s.name || "[Company name · to add]", s.addr || "[Registered address · to add]"].map(h).join(" · ");
  return `<div style="background:#FDF5EA;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#2a1712">
<div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;padding:24px">
<div style="font-size:22px;font-weight:bold;color:#C2361C;letter-spacing:.5px">A Tavola</div>
<h1 style="font-size:20px;margin:16px 0 8px">${h(title)}</h1><div style="font-size:15px;line-height:1.5">${body}</div></div>
<p style="max-width:520px;margin:16px auto 0;font-size:12px;line-height:1.5;color:#8a7a70">A Tavola · ${co}${unsub ? `<br><a href="${APP}/?unsub=${unsub}" style="color:#8a7a70">Stop offer emails</a>` : ""}</p></div>`;
}
async function mail(to: string, subject: string, html: string, unsub?: string) {
  const key = Deno.env.get("RESEND_API_KEY") || await setting("resend_key");
  const from = Deno.env.get("MAIL_FROM") || await setting("mail_from");
  if (!key || !from) throw new Say("Email sign-in isn't switched on yet. Use SMS for now.");
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from, to, subject, html,
      headers: unsub ? { "List-Unsubscribe": `<${FN}?unsub=${unsub}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } : undefined,
    }),
  });
  if (!r.ok) throw new Say("Could not send the email. Try again.");
}
async function unsub(token: string) {
  if (!/^[0-9a-f-]{36}$/.test(token)) return false;
  const { data } = await db.from("customers").update({ marketing_ok: false, marketing_at: new Date().toISOString() }).eq("unsub_token", token).select("device_hash");
  return !!data?.length;
}
const itemsHtml = (lines: Record<string, any>[]) => lines.map((l) => `${l.q}× ${h(l.name)}`).join("<br>");

// Same defaults as the app, used until the owner saves a menu.
const DEFAULT = {
  menu: [
    { id: "b1", cat: "Breakfast", name: "Cornetto alla crema", price: 2.8 },
    { id: "b2", cat: "Breakfast", name: "Maritozzo con panna", price: 3.5 },
    { id: "b5", cat: "Breakfast", name: "Sfogliatella", price: 3.5 },
    { id: "b6", cat: "Breakfast", name: "Bombolone", price: 2.8 },
    { id: "b8", cat: "Breakfast", name: "Pastry box", price: 8.5 },
    { id: "b3", cat: "Breakfast", name: "Cappuccino", price: 3.2 },
    { id: "b7", cat: "Breakfast", name: "Caffè latte", price: 3.4 },
    { id: "b4", cat: "Breakfast", name: "Spremuta d'arancia", price: 4 },
    { id: "p1", cat: "Pasta", name: "Rigatoni all'amatriciana", price: 12.5 },
    { id: "p2", cat: "Pasta", name: "Trofie al pesto", price: 11.5 },
    { id: "p3", cat: "Pasta", name: "Lasagna al forno", price: 13, out: 1 },
    { id: "n1", cat: "Panini", name: "Focaccia mortadella", price: 10.5 },
    { id: "n2", cat: "Panini", name: "Piadina caprese", price: 9.5 },
    { id: "s1", cat: "Salads", name: "Panzanella", price: 9.8 },
    { id: "d1", cat: "Drinks", name: "Limonata", price: 3.5 },
    { id: "d2", cat: "Breakfast", name: "Espresso", price: 2.2 },
    { id: "x1", cat: "Desserts", name: "Tiramisù", price: 4.5 },
    { id: "x2", cat: "Desserts", name: "Cannolo siciliano", price: 3.8 },
  ],
  promo: { code: "LUNCHTAVOLA", pct: 20 },
  pts: 10,
  rewards: [{ p: 200, id: "d1" }, { p: 400, id: "x1" }, { p: 1000, id: "p1" }],
};
const EXTRAS: Record<string, number> = { parm: 1, burr: 3, chil: 0.5, bread: 1.5 };
const LARGE = 2, SLOT_CAP = 12; // sample: max orders per 15-minute pickup slot
const SLOTS = Array.from({ length: 8 }, (_, i) => {
  const m = 12 * 60 + i * 15;
  return String(m / 60 | 0).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
});

const hm = (m: number) => String(m / 60 | 0).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
const BSLOTS = Array.from({ length: 12 }, (_, i) => hm(7 * 60 + 30 + i * 15)); // sample breakfast pickup 07:30–10:15
const lux = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Luxembourg", weekday: "short", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, weekday: !["Sat", "Sun"].includes(p.weekday), min: +p.hour * 60 + +p.minute };
};
const isoWeek = () => {
  const d = new Date(lux().day + "T12:00:00Z"), t = new Date(d);
  t.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return `${t.getUTCFullYear()}-W${Math.ceil(((+t - +y) / 864e5 + 1) / 7)}`;
};

async function content() {
  const { data } = await db.from("content").select("value").eq("id", 1).maybeSingle();
  const v = data?.value ?? {};
  return {
    menu: Array.isArray(v.menu) && v.menu.length ? v.menu : DEFAULT.menu,
    promo: v.promo?.code ? { code: String(v.promo.code).toUpperCase(), pct: Math.max(5, Math.min(50, +v.promo.pct || 20)) } : DEFAULT.promo,
    pts: +v.pts > 0 ? Math.min(100, +v.pts) : DEFAULT.pts,
    // staff sold-out ticks, both ways: { dishId: 1 sold out | 0 back on }
    out: (v.out && typeof v.out === "object" && !Array.isArray(v.out) ? v.out : {}) as Record<string, number>,
    rewards: (Array.isArray(v.rewards) && v.rewards.length ? v.rewards : DEFAULT.rewards) as { p: number; id: string }[],
    raw: v,
  };
}

async function customer(device: unknown, name?: string) {
  if (typeof device !== "string" || !/^[a-f0-9]{32,64}$/.test(device)) throw new Error("Unknown device");
  const h = await sha("device:" + device);
  const { data } = await db.from("customers").select("*").eq("device_hash", h).maybeSingle();
  if (data) return data;
  const { data: c, error } = await db.from("customers").insert({ device_hash: h, name: name || null }).select().single();
  if (error) throw new Error("Try again");
  return c;
}

// BIOME loyalty card (Google Wallet). Secrets BIOME_URL + BIOME_API_KEY; without them the card is simply off.
// The card is keyed by a hash of the customer, never the device id itself.
async function biome(me: Record<string, any>, orderId?: string) {
  const url = Deno.env.get("BIOME_URL"), key = Deno.env.get("BIOME_API_KEY");
  if (!url || !key) return null;
  const call = async (path: string, body: unknown) => {
    const r = await fetch(url.replace(/\/$/, "") + "/api/index.php/connect/" + path, {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + key }, body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error("biome " + r.status);
    return await r.json();
  };
  const externalId = await sha("biome:" + me.device_hash);
  const card = await call("customers", { externalId, name: me.name || "Guest" });
  return orderId ? await call("stamps", { externalId, orderId }) : card;
}

// Staff passcode, set by the owner in Owner settings. 5 wrong tries lock it for 15 minutes.
async function staffOk(pin: unknown) {
  if (typeof pin !== "string" || pin.length < 4 || pin.length > 100) return "Enter the staff passcode";
  const { data: sec } = await db.from("staff_secret").select("*").eq("id", 1).maybeSingle();
  if (!sec) return "No staff passcode yet. The owner sets it in Owner settings.";
  if (sec.locked_until && new Date(sec.locked_until) > new Date()) return "Too many tries. Wait 15 minutes.";
  if (sec.pin_hash !== await sha("staff:" + pin)) {
    const f = (sec.fails ?? 0) + 1;
    await db.from("staff_secret").update({ fails: f >= 5 ? 0 : f, locked_until: f >= 5 ? new Date(Date.now() + 15 * 60_000).toISOString() : null }).eq("id", 1);
    return "Wrong passcode";
  }
  if (sec.fails) await db.from("staff_secret").update({ fails: 0, locked_until: null }).eq("id", 1);
  return "";
}

const pub = (o: Record<string, any>) => ({
  id: o.id, code: o.code, name: o.name, slot: o.slot, lines: o.lines, subtotal: +o.subtotal, discount: +o.discount,
  tip: +o.tip, total: +o.total, promo: o.promo, pay: o.pay, paid: o.paid, status: o.status, group: o.group_code,
  notify: o.notify, status_at: o.status_at, created_at: o.created_at,
});

async function coffeeCounts() {
  const n = async (when: string) => (await db.from("requests").select("id", { count: "exact", head: true }).eq("kind", "coffee").eq("payload->>when", when)).count ?? 0;
  return { lunch: await n("lunch"), afternoon: await n("afternoon") };
}

async function place(b: Record<string, any>) {
  const c = await content(), me = await customer(b.device, str(b.name, 40));
  const name = str(b.name, 40) || me.name || "Guest";
  const slot = String(b.slot ?? "");
  const pay = ["apple", "google", "card", "terminal"].includes(String(b.pay)) ? String(b.pay) : "";
  if (!pay) return json({ error: "Choose how to pay" }, 400);
  if (!Array.isArray(b.items) || !b.items.length || b.items.length > 40) return json({ error: "Your bag is empty" }, 400);

  const lines = [];
  let bf = 0, lunch = 0, cost = 0; // points spent on free rewards
  for (const it of b.items as Record<string, any>[]) {
    const d = c.menu.find((m: Record<string, any>) => m.id === it.id);
    if (!d || d.hide) return json({ error: "A dish in your bag is no longer on the menu" }, 409);
    if (d.id in c.out ? c.out[d.id] : d.out) return json({ error: `${d.name} just sold out` }, 409);
    if (d.cat === "Breakfast") bf++; else lunch++;
    if (it.free) {
      const rw = c.rewards.find((r) => r.id === d.id);
      if (!rw) return json({ error: `${d.name} is not a reward` }, 400);
      cost += +rw.p;
      lines.push({ id: d.id, name: d.name, q: 1, x: [], large: 0, unit: 0, free: 1, note: str(it.note, 80), who: str(it.who, 30) });
      continue;
    }
    const q = Math.floor(+it.q || 0);
    if (q < 1 || q > 20) return json({ error: "Check the quantities" }, 400);
    const x = Array.isArray(it.x) ? [...new Set(it.x.map(String))].filter((k) => k in EXTRAS).slice(0, 3) : [];
    const large = it.large && d.cat === "Pasta" ? 1 : 0;
    const unit = +d.price + (large ? LARGE : 0) + x.reduce((a, k) => a + EXTRAS[k], 0);
    lines.push({ id: d.id, name: d.name, q, x, large, unit: r2(unit), note: str(it.note, 80), who: str(it.who, 30) });
  }
  if (bf && lunch) return json({ error: "Breakfast and lunch are separate orders" }, 400);
  const [h, m] = slot.split(":").map(Number);
  if (bf ? !BSLOTS.includes(slot) || h * 60 + m < lux().min + 10 : !SLOTS.includes(slot)) {
    return json({ error: bf ? "Breakfast pickup is 07:30–10:15. Choose a later time." : "Choose a pickup time" }, 400);
  }
  if (cost > me.points) return json({ error: "Not enough points for this reward" }, 400);
  const subtotal = r2(lines.reduce((a, l) => a + l.unit * l.q, 0));

  let discount = 0, promo = null;
  if (b.promo) {
    const code = str(b.promo, 20).toUpperCase();
    // the shop code, or a friend's invite code (letters + 20), same rule as the app
    if (code !== c.promo.code && !/^[A-Z]{2,8}20$/.test(code)) return json({ error: "That code doesn't exist" }, 400);
    if (me.promo_used) return json({ error: "This code is for your first order only" }, 400);
    if (!lux().weekday) return json({ error: "This code works Monday to Friday" }, 400);
    discount = r2(subtotal * c.promo.pct / 100);
    promo = code;
  }
  const tip = Math.max(0, Math.min(20, r2(+(b.tip ?? 0) || 0)));
  const total = r2(subtotal - discount + tip);

  const { day } = lux();
  const { count } = await db.from("orders").select("id", { count: "exact", head: true }).eq("day", day).eq("slot", slot).lt("status", 4);
  if ((count ?? 0) >= SLOT_CAP) return json({ error: `${slot} is full. Choose another time.` }, 409);

  // Order codes count up from A01 each day; retry if two orders land at once.
  for (let tryN = 0; tryN < 5; tryN++) {
    const { count: n } = await db.from("orders").select("id", { count: "exact", head: true }).eq("day", day);
    const code = "A" + String((n ?? 0) + 1 + tryN).padStart(2, "0");
    const { data, error } = await db.from("orders").insert({
      day, code, device_hash: me.device_hash, name, contact: str(b.contact, 80), notify: str(b.notify, 12), slot, lines,
      subtotal, discount, tip, total, promo, pay, paid: false, group_code: str(b.group, 12) || null,
    }).select().single();
    if (!error) {
      const up: Record<string, any> = { name };
      if (promo) up.promo_used = true;
      if (cost) up.points = me.points - cost; // ponytail: read-then-write, use an SQL function if two orders race
      await db.from("customers").update(up).eq("device_hash", me.device_hash);
      if (b.notify === "email" && me.email_verified_at) {
        await mail(me.email, `Order ${code} · pickup ${slot}`, await page(`Thanks, ${name}! Order ${code} is in`,
          `<p>Pick it up at <b>${slot}</b> at the truck. Show this code: <b style="font-size:18px">${code}</b></p><p>${itemsHtml(lines)}</p><p>Total <b>€${total.toFixed(2)}</b>${pay === "terminal" ? " · pay at the truck" : ""}</p><p>We'll email you again when it's ready.</p>`)).catch(() => {});
      }
      return json({ order: pub(data) });
    }
    if (error.code !== "23505") break;
  }
  return json({ error: "Could not place the order. Try again." }, 500);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const u = new URL(req.url).searchParams.get("unsub");
  if (u) return json({ ok: await unsub(u) });
  try {
    const b = await req.json();
    if (JSON.stringify(b).length > 20_000) return json({ error: "Too big" }, 400);
    switch (b.op) {
      case "place": return await place(b);

      case "order": { // a customer follows their own order
        const me = await customer(b.device);
        const { data } = await db.from("orders").select("*").eq("id", String(b.id)).eq("device_hash", me.device_hash).maybeSingle();
        return data ? json({ order: pub(data) }) : json({ error: "Order not found" }, 404);
      }

      case "me": { // points, stamps and recent orders
        const me = await customer(b.device);
        const { data } = await db.from("orders").select("*").eq("device_hash", me.device_hash).order("created_at", { ascending: false }).limit(20);
        return json({ me: { name: me.name, points: me.points, stamps: me.stamps, collected: me.collected, promo_used: me.promo_used, email: me.email_verified_at ? me.email : null, marketing_ok: me.marketing_ok, birthday: me.birthday }, orders: (data ?? []).map(pub) });
      }

      case "wallet": { // "Add to Google Wallet" link for this customer's loyalty card
        const card = await biome(await customer(b.device)).catch(() => null);
        if (!card?.googleWalletUrl) return json({ error: "Wallet cards are not ready yet" }, 503);
        return json({ url: card.googleWalletUrl, stamps: card.stamps, of: card.stampsRequired });
      }

      case "vote": {
        const me = await customer(b.device), choice = Math.floor(+b.choice);
        if (!(choice >= 0 && choice <= 2)) return json({ error: "Pick a dish" }, 400);
        await db.from("votes").upsert({ device_hash: me.device_hash, week: isoWeek(), choice });
      } // falls through to return the counts
      case "votes": {
        const { data } = await db.from("votes").select("choice").eq("week", isoWeek());
        const counts = [0, 0, 0];
        (data ?? []).forEach((v) => counts[v.choice]++);
        return json({ counts });
      }

      case "coffee": return json({ counts: await coffeeCounts() });

      case "code": { // email a 6-digit sign-in code. Per address: 1 every 30 s, 5 an hour, valid 10 minutes
        await customer(b.device);
        const email = String(b.email ?? "").trim().toLowerCase();
        if (!okEmail(email)) return json({ error: "Enter a valid email address" }, 400);
        const { data: row } = await db.from("email_codes").select("*").eq("email", email).maybeSingle();
        const now = Date.now();
        let sent = 1, ws = new Date(now).toISOString();
        if (row) {
          const inWin = now - +new Date(row.window_start) < 3600e3;
          if (inWin && row.sent >= 5) return json({ error: "Too many codes. Try again in an hour." }, 429);
          if (now - (+new Date(row.expires_at) - 600e3) < 30e3) return json({ error: "Wait 30 seconds before asking again" }, 429);
          if (inWin) { sent = row.sent + 1; ws = row.window_start; }
        }
        const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, "0");
        // ponytail: limits are per address only; add a per-device or IP limit if someone abuses it
        await mail(email, `${code} is your A Tavola code`, await page("Your sign-in code",
          `<p style="font-size:30px;letter-spacing:6px;font-weight:bold;margin:8px 0">${code}</p><p>Type it in the app within 10 minutes. If you didn't ask for it, ignore this email.</p>`));
        await db.from("email_codes").upsert({ email, code_hash: await sha(`code:${email}:${code}`), expires_at: new Date(now + 600e3).toISOString(), tries: 0, sent, window_start: ws });
        return json({ ok: true });
      }

      case "verify": { // check the code; the email then belongs to this phone
        const me = await customer(b.device);
        const email = String(b.email ?? "").trim().toLowerCase(), code = String(b.code ?? "");
        const { data: row } = await db.from("email_codes").select("*").eq("email", email).maybeSingle();
        if (!row || +new Date(row.expires_at) < Date.now()) return json({ error: "That code has expired. Ask for a new one." }, 400);
        if (row.tries >= 5) return json({ error: "Too many tries. Ask for a new code." }, 429);
        if (row.code_hash !== await sha(`code:${email}:${code}`)) {
          await db.from("email_codes").update({ tries: row.tries + 1 }).eq("email", email);
          return json({ error: "That code doesn't match. Use the latest one we sent." }, 400);
        }
        await db.from("email_codes").delete().eq("email", email);
        // Same email used on another phone before: its points, stamps and choices move to this phone.
        // ponytail: orders stay listed on the old phone; move them too if customers ask
        const { data: old } = await db.from("customers").select("*").eq("email", email).neq("device_hash", me.device_hash);
        const up: Record<string, any> = { email, email_verified_at: new Date().toISOString() };
        if (old?.length) {
          up.points = me.points + old.reduce((a, c) => a + c.points, 0);
          up.stamps = Math.min(10, me.stamps + old.reduce((a, c) => a + c.stamps, 0));
          up.collected = me.collected + old.reduce((a, c) => a + c.collected, 0);
          up.promo_used = me.promo_used || old.some((c) => c.promo_used);
          const o = old[0];
          up.name = me.name || o.name; up.birthday = me.birthday || o.birthday;
          if (o.marketing_ok && !me.marketing_ok) { up.marketing_ok = true; up.marketing_at = o.marketing_at; }
          await db.from("customers").update({ email: null, email_verified_at: null, points: 0, stamps: 0, collected: 0, marketing_ok: false })
            .in("device_hash", old.map((c) => c.device_hash));
        }
        const { data: cu } = await db.from("customers").update(up).eq("device_hash", me.device_hash).select().single();
        return json({ ok: true, me: { name: cu.name, points: cu.points, stamps: cu.stamps, promo_used: cu.promo_used, email, marketing_ok: cu.marketing_ok, birthday: cu.birthday } });
      }

      case "profile": { // name, birthday (day and month) and "email me offers"
        const me = await customer(b.device);
        const up: Record<string, any> = {};
        if (typeof b.name === "string") up.name = str(b.name, 40) || null;
        if (b.birthday !== undefined) {
          const v = String(b.birthday || "");
          if (v && !/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v)) return json({ error: "Pick a day and a month" }, 400);
          up.birthday = v || null;
        }
        if (b.marketing !== undefined) {
          if (b.marketing && !me.email_verified_at) return json({ error: "Confirm your email first" }, 400);
          up.marketing_ok = !!b.marketing; up.marketing_at = new Date().toISOString(); // when they said yes or no
        }
        const { error } = await db.from("customers").update(up).eq("device_hash", me.device_hash);
        return error ? json({ error: "Could not save" }, 500) : json({ ok: true });
      }

      case "unsub": return (await unsub(String(b.token ?? ""))) ? json({ ok: true }) : json({ error: "That link has expired" }, 404);

      case "daily": { // once a day from the database scheduler: birthday wishes
        if (!b.key || b.key !== await setting("cron_key")) return json({ error: "No" }, 401);
        const { day } = lux(), md = day.slice(5), year = +day.slice(0, 4);
        const { data: list } = await db.from("customers").select("device_hash,name,email,unsub_token,bday_sent")
          .eq("marketing_ok", true).eq("birthday", md).not("email_verified_at", "is", null);
        let n = 0;
        for (const c of list ?? []) {
          if (c.bday_sent === year) continue;
          await mail(c.email, "Happy birthday from A Tavola", await page(`Happy birthday${c.name ? ", " + c.name : ""}!`,
            "<p>Everyone at the truck wishes you a lovely day. Come and see us for lunch.</p>", c.unsub_token)).then(() => n++).catch(() => {});
          await db.from("customers").update({ bday_sent: year }).eq("device_hash", c.device_hash);
        }
        return json({ ok: true, birthdays: n });
      }

      case "offer": { // the owner emails an offer, sent through the owner function after the passcode check
        if (!b.key || b.key !== await setting("cron_key")) return json({ error: "No" }, 401);
        const { data: list } = await db.from("customers").select("name,email,unsub_token").eq("marketing_ok", true).not("email_verified_at", "is", null);
        if (b.count) return json({ count: list?.length ?? 0 });
        const subject = str(b.subject, 120), text = String(b.text ?? "").slice(0, 3000).trim();
        if (!subject || !text) return json({ error: "Write a subject and a message" }, 400);
        const body = text.split(/\n{2,}/).map((p) => `<p>${h(p).replace(/\n/g, "<br>")}</p>`).join("");
        let n = 0;
        for (const c of list ?? []) {
          // ponytail: one email per call; switch to Resend's batch endpoint past a few hundred customers
          await mail(c.email, subject, await page(subject, body, c.unsub_token)).then(() => n++).catch(() => {});
        }
        return json({ ok: true, sent: n });
      }

      case "request": { // office lunch, pass waitlist, gift, rescue bag, rating, week plan, coffee vote
        const me = await customer(b.device);
        const kind = String(b.kind);
        if (kind === "coffee") { // one vote per device: when they want coffee outside breakfast
          const when = String(b.payload?.when);
          if (!["lunch", "afternoon"].includes(when)) return json({ error: "Pick lunch or afternoon" }, 400);
          await db.from("requests").delete().eq("kind", "coffee").eq("device_hash", me.device_hash);
          const { error } = await db.from("requests").insert({ kind, device_hash: me.device_hash, payload: { when } });
          return error ? json({ error: "Could not send" }, 500) : json({ ok: true, counts: await coffeeCounts() });
        }
        if (!["office", "pass", "gift", "rescue", "rating", "week"].includes(kind)) return json({ error: "Unknown request" }, 400);
        if (!b.payload || typeof b.payload !== "object" || JSON.stringify(b.payload).length > 4000) return json({ error: "Too big" }, 400);
        const { error } = await db.from("requests").insert({ kind, device_hash: me.device_hash, payload: b.payload });
        return error ? json({ error: "Could not send" }, 500) : json({ ok: true });
      }

      case "staff": {
        const bad = await staffOk(b.pin);
        if (bad) return json({ error: bad }, 401);
        const { day } = lux();
        if (b.action === "set") {
          const status = Math.floor(+b.status);
          if (!(status >= 1 && status <= 4)) return json({ error: "Unknown step" }, 400);
          const { data: o } = await db.from("orders").select("*").eq("id", String(b.id)).maybeSingle();
          if (!o) return json({ error: "Order not found" }, 404);
          if (o.status >= 3) return json({ error: `${o.code} is already closed` }, 409);
          const up: Record<string, any> = { status, status_at: new Date().toISOString() };
          if (status === 3) up.paid = true; // handed over: paid online or on the terminal
          const { data, error } = await db.from("orders").update(up).eq("id", o.id).eq("status", o.status).select().single();
          if (error || !data) return json({ error: "Someone else just updated this order" }, 409);
          if (status === 2 && o.notify === "email") {
            const { data: cu } = await db.from("customers").select("email,email_verified_at").eq("device_hash", o.device_hash).single();
            if (cu?.email_verified_at) {
              await mail(cu.email, `Order ${o.code} is ready`, await page(`Your order ${o.code} is ready`,
                `<p>Come to the truck and show code <b style="font-size:18px">${o.code}</b>.</p><p>${itemsHtml(o.lines)}</p>`)).catch(() => {});
            }
          }
          if (status === 3) { // points and a stamp when the lunch is collected
            const c = await content();
            const { data: cu } = await db.from("customers").select("points,stamps,collected").eq("device_hash", o.device_hash).single();
            if (cu) await db.from("customers").update({
              points: cu.points + Math.floor(+o.total * c.pts), stamps: Math.min(10, cu.stamps + 1), collected: cu.collected + 1,
            }).eq("device_hash", o.device_hash);
            // same stamp on the Wallet card; the order id makes a retry harmless
            const { data: who } = await db.from("customers").select("*").eq("device_hash", o.device_hash).single();
            if (who) await biome(who, o.id).catch(() => {});
          }
          return json({ order: pub(data) });
        }
        if (b.action === "soldout") { // tick a dish sold out or back on
          const c = await content();
          // kept apart so the owner's menu (photos, texts) is never touched
          const id = str(b.id, 24);
          if (!c.menu.some((m: Record<string, any>) => m.id === id)) return json({ error: "Unknown dish" }, 400);
          const { error } = await db.from("content").upsert({ id: 1, value: { ...c.raw, out: { ...c.out, [id]: b.out ? 1 : 0 } }, updated_at: new Date().toISOString() });
          return error ? json({ error: "Could not save" }, 500) : json({ ok: true });
        }
        const { data } = await db.from("orders").select("*").eq("day", day).order("created_at");
        // staff message the customer from the truck's phone, so they get the number, only while the order is open
        return json({ orders: (data ?? []).map((o) => ({ ...pub(o), contact: o.status < 3 && ["sms", "whatsapp"].includes(o.notify) ? o.contact : "" })) });
      }
    }
    return json({ error: "Unknown request" }, 400);
  } catch (e) {
    if (e instanceof Say) return json({ error: e.message }, 503);
    const m = e instanceof Error && e.message === "Unknown device" ? "Unknown device" : "Something went wrong";
    return json({ error: m }, m === "Unknown device" ? 400 : 500);
  }
});
