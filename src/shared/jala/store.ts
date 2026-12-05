import { useLayoutEffect, useSyncExternalStore } from "react";
import {
  SEED_ORDERS,
  SEED_PRODUCTS,
  MY_STORE_ID,
  MY_STORE_NAME,
  IMAGES,
} from "./data";
import type { Address, Category, Order, OrderStatus, Product } from "./data";
import { syncLiveMarineWeather, ZONES, type ZoneStatus } from "./aceh";
// @ts-ignore - file konfigurasi JS di folder src
import { supabase } from "../../supabaseClient";

/** Sakelar Fitur: false = Fokus penuh Cuaca & Keselamatan Nelayan; true = Aktifkan kembali E-Commerce */
export const ENABLE_MARKETPLACE = false;

// Tambahkan email pribadi CEO di sini kapan saja
export const CEO_EMAILS = ["fadluramadhanu@gmail.com"];

export const ADMIN_EMAILS = ["admin@jalalaot.id", ...CEO_EMAILS];

export function isCeo(u: User | null) {
  return !!u && CEO_EMAILS.includes(u.email.trim().toLowerCase());
}

let marineSyncTimer: number | null = null;

export function startMarineAutoSync(intervalMs = 30 * 60 * 1000) {
  if (typeof window === "undefined") return;
  if (marineSyncTimer !== null) return;

  const runSync = async () => {
    const autoStatuses = await syncLiveMarineWeather();
    if (Object.keys(autoStatuses).length > 0) {
      set({
        zoneStatus: {
          ...state.zoneStatus,
          ...autoStatuses,
        },
      });
    }
  };

  void runSync();
  marineSyncTimer = window.setInterval(() => {
    if (document.visibilityState === "visible") {
      void runSync();
    }
  }, intervalMs);
}

export function getUserRoleBadge(u: User | null): {
  label: string;
  kind: "ceo" | "admin" | "member";
} {
  if (isCeo(u)) return { label: "CEO / Founder", kind: "ceo" };
  if (isAdmin(u)) return { label: "Admin Panglima Laot", kind: "admin" };
  return { label: "Nelayan / Pengguna", kind: "member" };
}

export type View = "buyer" | "seller" | "orders" | "profile" | "admin" | "ceo";

export type User = {
  name: string;
  email: string;
  phone: string;
  regency: string;
  district: string;
  detail: string;
  hasStore: boolean;
  role?: string;
};

export type CartLine = { productId: string; qty: number };

export type PlacedSummary = {
  invoice: string;
  orderIds: string[];
  address: Address;
  coldChain: string;
  eta: string;
  total: number;
  shipping: number;
  itemCount: number;
  stores: string[];
};

export type JalaState = {
  adatDay: boolean;
  adatNote: string;
  broadcastMsg: string | null;
  broadcastAt: string | null;
  scheduledBroadcastMsg: string | null;
  scheduledBroadcastAt: string | null;
  systemLocked: boolean;
  autoFridayAdat: boolean;
  waveWarnThreshold: number;
  waveDangerThreshold: number;
  pinnedNotice: string | null;
  selectedZoneId: string;
  alertsEnabled: boolean;
  user: User | null;
  products: Product[];
  orders: Order[];
  cart: CartLine[];
  cartOpen: boolean;
  cartStep: "cart" | "review";
  cartPulse: number;
  authOpen: boolean;
  authMode: "login" | "register";
  authNotice: string | null;
  afterAuth: "seller" | "checkout" | null;
  mapOpen: boolean;
  zoneStatus: Record<string, ZoneStatus>;
  lastOrder: PlacedSummary | null;
  search: string;
  category: "all" | Category;
  toast: string | null;
};

export const DEMO_USER: User = {
  name: "Imol",
  email: "imol@laotjaya.id",
  phone: "0812 6633 1902",
  regency: "Banda Aceh",
  district: "Kuta Alam",
  detail: "Gampong Lampulo — Pelabuhan Perikanan Samudera Lampulo",
  hasStore: true,
};

export const ADMIN_USER: User = {
  name: "Rizqy Fadlu",
  email: ADMIN_EMAILS[1],
  phone: "0811 6800 2024",
  regency: "Banda Aceh",
  district: "Kuta Alam",
  detail: "Sekretariat Panglima Laot Aceh, Gampong Lampulo",
  hasStore: true,
};

/* ── Konfigurasi Pengiriman OTP Gmail (EmailJS) ── */
const EMAILJS_SERVICE_ID = "service_jaz4mqr";
const EMAILJS_TEMPLATE_ID = "template_43xt839";
const EMAILJS_PUBLIC_KEY = "oGWdt1DHW3ITtO8xG";

const ALLOWED_EMAIL_DOMAINS = [
  "gmail.com",
  "yahoo.com",
  "yahoo.co.id",
  "outlook.com",
  "hotmail.com",
  "icloud.com",
];

function isValidRealEmail(email: string): { ok: boolean; reason?: string } {
  const clean = email.trim().toLowerCase();
  const parts = clean.split("@");
  if (parts.length !== 2)
    return { ok: false, reason: "Format email tidak valid." };
  const [local, domain] = parts;
  if (local.length < 3 || local.length > 35) {
    return {
      ok: false,
      reason: "Gunakan alamat email aktif yang wajar (3–35 karakter).",
    };
  }
  if (/(.)\1{4,}/.test(local)) {
    return {
      ok: false,
      reason: "Alamat email terdeteksi tidak valid. Gunakan email aktif Anda.",
    };
  }
  const isAcademic = domain.endsWith(".ac.id") || domain.endsWith(".go.id");
  if (!ALLOWED_EMAIL_DOMAINS.includes(domain) && !isAcademic) {
    return {
      ok: false,
      reason:
        "Gunakan email resmi (@gmail.com, @yahoo.com, @outlook.com, atau email kampus .ac.id).",
    };
  }
  return { ok: true };
}

function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("62")) return "0" + digits.slice(2);
  return digits;
}

const otpCooldown = new Map<string, number>();

async function dispatchEmailOtp(toEmail: string, toName: string, code: string) {
  const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: EMAILJS_SERVICE_ID,
      template_id: EMAILJS_TEMPLATE_ID,
      user_id: EMAILJS_PUBLIC_KEY,
      template_params: {
        to_email: toEmail,
        to_name: toName || toEmail.split("@")[0],
        otp_code: code,
      },
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || "Gagal mengirim email verifikasi.");
  }
  return true;
}

const otpStore = new Map<string, { code: string; expiresAt: number }>();

/* ── Penyimpanan lokal + Sinkronisasi Cloud Supabase ── */

const KEY_SESSION = "jalalaot.sesi";
const KEY_ACCOUNTS = "jalalaot.akun";
const KEY_ORDERS = "jalalaot.pesanan";
const KEY_ALERTS = "jalalaot.alerts";
const KEY_DISMISSED_BROADCAST = "jalalaot.dismissed_broadcast";

function load<T>(key: string, fallback: T): T {
  try {
    if (typeof window === "undefined") return fallback;
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  try {
    if (typeof window === "undefined") return;
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* abaikan */
  }
}

function normalizeUser(u: Partial<User> | null): User | null {
  if (!u || !u.email) return null;
  return {
    name: u.name || u.email.split("@")[0],
    email: u.email,
    phone: u.phone ?? "",
    regency: u.regency ?? "Banda Aceh",
    district: u.district ?? "",
    detail: u.detail ?? "",
    hasStore: !!u.hasStore,
    role: u.role,
  };
}

type Account = { user: User; pass: string };

function hash(s: string) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

const savedOrders = load<Order[]>(KEY_ORDERS, []);

let state: JalaState = {
  adatDay: false,
  adatNote: "Hari Pantang Melaut ditetapkan oleh Majelis Panglima Laot Aceh.",
  broadcastMsg: null,
  broadcastAt: null,
  scheduledBroadcastMsg: null,
  scheduledBroadcastAt: null,
  systemLocked: false,
  autoFridayAdat: false,
  waveWarnThreshold: 1.25,
  waveDangerThreshold: 2.0,
  pinnedNotice: null,
  selectedZoneId: ZONES[0].id,
  alertsEnabled: load<boolean>(KEY_ALERTS, false),
  user: normalizeUser(load<Partial<User> | null>(KEY_SESSION, null)),
  products: SEED_PRODUCTS,
  orders: [...savedOrders, ...SEED_ORDERS],
  cart: [],
  cartOpen: false,
  cartStep: "cart",
  cartPulse: 0,
  authOpen: false,
  authMode: "login",
  authNotice: null,
  afterAuth: null,
  mapOpen: false,
  zoneStatus: {},
  lastOrder: null,
  search: "",
  category: "all",
  toast: null,
};

const listeners = new Set<() => void>();

export function set(
  patch: Partial<JalaState> | ((s: JalaState) => Partial<JalaState>),
) {
  const next = typeof patch === "function" ? patch(state) : patch;
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

/** Pencatatan Audit Log Otoritas Panglima Laot & CEO ke Supabase */
export async function recordAuthorityAudit(actionType: string, detail: string) {
  try {
    const actorEmail = state.user?.email ?? "system@jalalaot.id";
    const actorName = state.user?.name ?? "Sistem Otomatis";
    await supabase.from("jalalaot_audit_logs").insert({
      actor_email: actorEmail,
      actor_name: actorName,
      action_type: actionType,
      detail,
    });
  } catch {
    /* abaikan jika offline */
  }
}

/* ── Sirine Maritim Volume Penuh + Getaran Ponsel + Web Push / System Tray ── */

let sharedAudioCtx: AudioContext | null = null;
let hasUserInteracted = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined" || !hasUserInteracted) return null;
  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function registerBackgroundPushSubscription(
  reg: ServiceWorkerRegistration,
) {
  const vapidPublicKey =
    (import.meta as any)?.env?.VITE_VAPID_PUBLIC_KEY?.trim() || "";
  if (!vapidPublicKey || !("pushManager" in reg)) return;

  try {
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey) as any,
      });
    }

    const json = sub.toJSON();
    const p256dh = json.keys?.p256dh;
    const auth = json.keys?.auth;
    if (!json.endpoint || !p256dh || !auth) return;

    await supabase.from("jalalaot_push_subscriptions").upsert(
      {
        endpoint: json.endpoint,
        p256dh,
        auth,
        user_email: state.user?.email ?? null,
        regency: state.user?.regency ?? "Banda Aceh",
        updated_at: new Date().toISOString(),
      },
      { onConflict: "endpoint" },
    );
  } catch {
    /* abaikan jika push subscription belum dikonfigurasi */
  }
}

export function playMarineAlarm(urgent = false, forceUserGesture = false) {
  try {
    if (forceUserGesture) hasUserInteracted = true;
    if (typeof window === "undefined" || !hasUserInteracted) return;

    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(
        urgent ? [800, 200, 800, 200, 800, 200, 1000] : [400, 150, 400],
      );
    }

    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const pattern = urgent
      ? [987.77, 1318.51, 987.77, 1318.51, 987.77, 1318.51, 987.77, 1318.51]
      : [783.99, 1046.5, 1318.51];

    pattern.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = urgent ? "sawtooth" : "triangle";
      const start = now + i * 0.22;
      const dur = 0.2;

      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(1.0, start);
      gain.gain.exponentialRampToValueAtTime(0.01, start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur);
    });
  } catch {
    /* abaikan jika perangkat dalam mode bisu keras */
  }
}

export async function showSystemBarNotification(title: string, body: string) {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;

  const options: NotificationOptions & Record<string, unknown> = {
    body,
    icon: "https://raw.githubusercontent.com/rizqyfadlu/JalaLaot/main/Logo-JalaLaot.png",
    badge:
      "https://raw.githubusercontent.com/rizqyfadlu/JalaLaot/main/Logo-JalaLaot.png",
    vibrate: [800, 200, 800, 200, 1000],
    tag: "jalalaot-peringatan-cuaca",
    renotify: true,
    requireInteraction: true,
  };

  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      await reg.showNotification(title, options);
      return;
    }
  } catch {
    /* fallback ke Notification biasa jika SW gagal */
  }

  new Notification(title, options);
}

export async function enableMarineAlerts(): Promise<boolean> {
  hasUserInteracted = true;
  getAudioContext();
  playMarineAlarm(false, true);

  let swReg: ServiceWorkerRegistration | null = null;
  if (typeof window !== "undefined" && "serviceWorker" in navigator) {
    try {
      swReg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
    } catch {
      swReg = null;
    }
  }

  if (typeof window === "undefined" || !("Notification" in window)) {
    save(KEY_ALERTS, true);
    set({ alertsEnabled: true });
    toast("Peringatan suara & getar aktif!");
    return true;
  }

  let perm = Notification.permission;
  if (perm === "default") {
    perm = await Notification.requestPermission();
  }

  save(KEY_ALERTS, true);
  set({ alertsEnabled: true });

  const dangerZones = ZONES.filter(
    (z) => (state.zoneStatus[z.id] ?? z.status) !== "aman",
  );
  const summaryText = state.adatDay
    ? `PERINGATAN ADAT: ${state.adatNote}`
    : dangerZones.length > 0
      ? `Waspada cuaca laut di ${dangerZones.map((z) => z.name).join(", ")}. Cek detail gelombang & angin.`
      : "Seluruh zona perairan Aceh saat ini terpantau aman melaut.";

  if (perm === "granted") {
    if (swReg) {
      await registerBackgroundPushSubscription(swReg);
    }
    await showSystemBarNotification(
      "JalaLaot — Peringatan Dini Cuaca Laut",
      summaryText,
    );
    toast("Notifikasi latar belakang, sirine & getaran aktif!");
  } else {
    toast(
      "Izin notifikasi browser diblokir. Aktifkan di setelan ikon gembok URL.",
    );
  }
  return true;
}

function triggerPushWarning(title: string, body: string) {
  playMarineAlarm(true);
  toast(`${title}: ${body}`);
  if (state.alertsEnabled) {
    showSystemBarNotification(title, body);
  }
}

function triggerPushInfo(title: string, body: string) {
  if (!state.alertsEnabled) return;
  playMarineAlarm(false);
  toast(`${title}: ${body}`);
  showSystemBarNotification(title, body);
}

let lastNotifiedBroadcastAt: string | null = null;

/** Cek aturan otomatis Hari Pantang Jumat Pagi (00:00 - 13:30 WIB) */
function isFridayMorningAdatWindow(): boolean {
  const now = new Date();
  // Konversi ke WIB (UTC+7)
  const wibTime = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }),
  );
  const day = wibTime.getDay(); // 5 = Jumat
  const minutes = wibTime.getHours() * 60 + wibTime.getMinutes();
  return day === 5 && minutes >= 0 && minutes <= 13 * 60 + 30;
}

/** Sinkronisasi Status Hari Pantang, Maklumat, Zona, Siaran Darurat & Pengaturan CEO dari Supabase */
async function syncAdatSettingsFromSupabase() {
  try {
    const { data } = await supabase
      .from("jalalaot_settings")
      .select("*")
      .eq("id", "global")
      .maybeSingle();

    if (data) {
      const wasAdat = state.adatDay;
      const prevZones = { ...state.zoneStatus };
      const autoFriday = !!data.auto_friday_adat;
      const fridayLockActive = autoFriday && isFridayMorningAdatWindow();
      const nextAdat = !!data.adat_day || fridayLockActive;
      const nextNote = fridayLockActive
        ? "Pantang Melaut Otomatis Jumat Pagi (Hingga Selesai Shalat Jumat 13:30 WIB)."
        : data.adat_note ||
          "Hari Pantang Melaut ditetapkan oleh Majelis Panglima Laot Aceh.";
      const nextZones = (data.zone_status ?? {}) as Record<string, ZoneStatus>;

      let rawBroadcast = data.broadcast_msg as string | null;
      let rawBroadcastAt = data.broadcast_at as string | null;
      const schedMsg = (data.scheduled_broadcast_msg as string | null) ?? null;
      const schedAt = (data.scheduled_broadcast_at as string | null) ?? null;
      const sysLocked = !!data.system_locked;
      const warnThr = Number(data.wave_warn_threshold ?? 1.25);
      const dangerThr = Number(data.wave_danger_threshold ?? 2.0);
      const pinned = (data.pinned_notice as string | null) ?? null;

      if (schedMsg && schedAt && new Date(schedAt).getTime() <= Date.now()) {
        rawBroadcast = schedMsg;
        rawBroadcastAt = schedAt;
        await supabase.from("jalalaot_settings").upsert({
          id: "global",
          broadcast_msg: schedMsg,
          broadcast_at: schedAt,
          scheduled_broadcast_msg: null,
          scheduled_broadcast_at: null,
          updated_at: new Date().toISOString(),
        });
      }

      const dismissedAt = load<string | null>(KEY_DISMISSED_BROADCAST, null);

      const showBroadcast =
        rawBroadcast && rawBroadcastAt && rawBroadcastAt !== dismissedAt
          ? rawBroadcast
          : null;

      set((s) => ({
        adatDay: nextAdat,
        adatNote: nextNote,
        broadcastMsg: showBroadcast,
        broadcastAt: showBroadcast ? rawBroadcastAt : null,
        scheduledBroadcastMsg: schedMsg,
        scheduledBroadcastAt: schedAt,
        systemLocked: sysLocked,
        autoFridayAdat: autoFriday,
        waveWarnThreshold: warnThr,
        waveDangerThreshold: dangerThr,
        pinnedNotice: pinned,
        zoneStatus: { ...s.zoneStatus, ...nextZones },
      }));

      if (
        showBroadcast &&
        rawBroadcastAt &&
        lastNotifiedBroadcastAt !== rawBroadcastAt
      ) {
        const isFirstLoad = lastNotifiedBroadcastAt === null;
        lastNotifiedBroadcastAt = rawBroadcastAt;
        if (!isFirstLoad) {
          triggerPushWarning("Siaran Darurat Panglima Laot", showBroadcast);
        }
      }

      if (!wasAdat && nextAdat) {
        triggerPushWarning("Hukom Adat Laot — Hari Pantang Melaut", nextNote);
      } else if (wasAdat && !nextAdat) {
        triggerPushInfo(
          "Laut Dibuka Kembali",
          "Hari Pantang Melaut selesai. Silakan cek kondisi cuaca zona sebelum melaut.",
        );
      }

      ZONES.forEach((z) => {
        const oldSt = prevZones[z.id];
        const newSt = nextZones[z.id];
        if (oldSt && newSt && oldSt !== newSt) {
          if (newSt === "aman") {
            triggerPushInfo(
              `Aman Melaut — ${z.name}`,
              `Status ${z.name} kini kembali Aman Melaut.`,
            );
          } else {
            triggerPushWarning(
              `Peringatan Zona ${z.name}`,
              newSt === "bahaya"
                ? `${z.name} ditutup (Bahaya / Dilarang Melaut).`
                : `${z.name} berstatus Waspada gelombang & angin.`,
            );
          }
        }
      });
    }
  } catch {
    /* abaikan jika offline */
  }
}

export function dismissBroadcast() {
  if (state.broadcastAt) {
    save(KEY_DISMISSED_BROADCAST, state.broadcastAt);
  }
  set({ broadcastMsg: null });
}

async function syncMarketplaceFromSupabase() {
  if (!ENABLE_MARKETPLACE) return;
  try {
    const [{ data: dbProducts }, { data: dbOrders }] = await Promise.all([
      supabase
        .from("jalalaot_products")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("jalalaot_orders")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    const mappedProducts: Product[] = (dbProducts ?? []).map((p: any) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      pricePerKg: Number(p.price_per_kg),
      storeId: p.store_id,
      storeName: p.store_name,
      location: p.location,
      temp: p.temp,
      tempKind: p.temp_kind,
      timeLabel: p.time_label,
      stockKg: Number(p.stock_kg),
      image: p.image,
    }));

    const mappedOrders: Order[] = (dbOrders ?? []).map((o: any) => ({
      id: o.id,
      invoice: o.invoice,
      storeId: o.store_id,
      storeName: o.store_name,
      customer: o.customer,
      district: o.district,
      items: o.items,
      delivery: o.delivery,
      status: o.status,
      placedAt: o.placed_at,
      buyerEmail: o.buyer_email,
      address: o.address,
      shippingFee: Number(o.shipping_fee),
      coldChain: o.cold_chain,
    }));

    set({
      products: [...mappedProducts, ...SEED_PRODUCTS],
      orders: [...mappedOrders, ...SEED_ORDERS],
    });
  } catch {
    /* gunakan data bawaan jika offline */
  }
}

if (typeof window !== "undefined") {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => {
        if (
          state.alertsEnabled &&
          "Notification" in window &&
          Notification.permission === "granted"
        ) {
          void registerBackgroundPushSubscription(reg);
        }
      })
      .catch(() => {});
  }

  const unlockAudio = () => {
    hasUserInteracted = true;
    getAudioContext();
    window.removeEventListener("pointerdown", unlockAudio);
  };
  window.addEventListener("pointerdown", unlockAudio, { once: true });

  Promise.all([syncAdatSettingsFromSupabase(), syncLiveMarineWeather()]).then(
    ([, liveStatuses]) => {
      if (Object.keys(liveStatuses).length > 0) {
        set((s) => ({
          zoneStatus: { ...liveStatuses, ...s.zoneStatus },
        }));
      }

      const badZones = ZONES.filter((z) => {
        const st = state.zoneStatus[z.id] ?? z.status;
        return st === "bahaya" || st === "waspada";
      });
      if (state.alertsEnabled && badZones.length > 0) {
        triggerPushWarning(
          "Peringatan Cuaca Buruk Perairan Aceh",
          `${badZones.length} zona berstatus Waspada/Bahaya (${badZones.map((z) => z.name).join(", ")}).`,
        );
      }
    },
  );

  startMarineAutoSync(30 * 60 * 1000);
  syncMarketplaceFromSupabase();

  setInterval(syncAdatSettingsFromSupabase, 10000);

  let idleTimer: ReturnType<typeof setTimeout>;
  const resetIdleTimer = () => {
    clearTimeout(idleTimer);
    if (state.user) {
      idleTimer = setTimeout(
        () => {
          if (state.user) {
            save(KEY_SESSION, null);
            set({ user: null, cartOpen: false });
            toast("Sesi berakhir otomatis demi keamanan akun Anda");
          }
        },
        10 * 60 * 1000,
      );
    }
  };
  ["mousedown", "keydown", "touchstart", "scroll"].forEach((ev) =>
    window.addEventListener(ev, resetIdleTimer, { passive: true }),
  );
  resetIdleTimer();
}

export function useJala(): JalaState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}

export function isAdmin(u: User | null) {
  if (!u) return false;
  const emailMatch = ADMIN_EMAILS.includes(u.email.trim().toLowerCase());
  const roleMatch = !!u.role && u.role.toLowerCase().includes("admin");
  return emailMatch || roleMatch || isCeo(u);
}

const applied: { adatDay?: boolean; signedIn?: boolean; admin?: boolean } = {};
export function useControls(c: {
  adatDay?: boolean;
  signedIn?: boolean;
  admin?: boolean;
}) {
  useLayoutEffect(() => {
    const patch: Partial<JalaState> = {};
    if (c.adatDay !== undefined && c.adatDay !== applied.adatDay) {
      applied.adatDay = c.adatDay;
      patch.adatDay = c.adatDay;
    }
    if (c.signedIn !== undefined && c.signedIn !== applied.signedIn) {
      const first = applied.signedIn === undefined;
      applied.signedIn = c.signedIn;
      if (c.signedIn && !state.user) {
        patch.user = DEMO_USER;
        save(KEY_SESSION, DEMO_USER);
      } else if (!c.signedIn && !first) {
        patch.user = null;
        save(KEY_SESSION, null);
      }
    }
    if (c.admin !== undefined && c.admin !== applied.admin) {
      applied.admin = c.admin;
      if (c.admin && !isAdmin(patch.user ?? state.user))
        patch.user = ADMIN_USER;
    }
    if (Object.keys(patch).length) set(patch);
  }, [c.adatDay, c.signedIn, c.admin]);
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;
export function toast(msg: string) {
  set({ toast: msg });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => set({ toast: null }), 8000);
}

/** Verifikasi PIN Pribadi Admin dari Supabase (Khusus CEO terenkripsi hash) */
export async function verifyAdminPin(
  email: string | undefined,
  inputPin: string,
): Promise<{ ok: boolean; error?: string }> {
  const cleanPin = inputPin.trim();
  if (!cleanPin) return { ok: false, error: "Masukkan PIN Otoritas Anda." };

  const cleanEmail = email?.trim().toLowerCase();
  if (cleanEmail) {
    try {
      const { data } = await supabase
        .from("jalalaot_users")
        .select("admin_pin")
        .eq("email", cleanEmail)
        .maybeSingle();

      if (data?.admin_pin) {
        const stored: string = data.admin_pin;
        const isMatch = stored.startsWith("hash:")
          ? stored === `hash:${hash(cleanPin)}`
          : stored === cleanPin;

        if (isMatch) return { ok: true };
        return {
          ok: false,
          error: "PIN Otoritas pribadi Anda salah. Periksa kembali.",
        };
      }
    } catch {
      /* fallback ke PIN default jika offline */
    }
  }

  if (cleanPin === "1144") return { ok: true };
  return { ok: false, error: "PIN Otoritas salah." };
}

/** Ganti PIN Pribadi Admin ke Supabase (Khusus CEO otomatis di-hash, tidak plain) */
export async function updateMyAdminPin(
  newPin: string,
): Promise<{ ok: boolean; error?: string }> {
  const u = state.user;
  if (!u)
    return { ok: false, error: "Silakan login sebagai Admin terlebih dahulu." };

  const cleanPin = newPin.trim();
  if (!/^\d{4,6}$/.test(cleanPin)) {
    return { ok: false, error: "PIN harus berupa 4 sampai 6 digit angka." };
  }

  const cleanEmail = u.email.trim().toLowerCase();
  const isCeoUser = CEO_EMAILS.includes(cleanEmail);
  const valueToSave = isCeoUser ? `hash:${hash(cleanPin)}` : cleanPin;

  try {
    const { error } = await supabase
      .from("jalalaot_users")
      .update({ admin_pin: valueToSave })
      .eq("email", cleanEmail);

    if (error) return { ok: false, error: error.message };
    await recordAuthorityAudit(
      "Ganti PIN Otoritas",
      `${cleanEmail} memperbarui PIN keamanan.`,
    );
    toast(
      isCeoUser
        ? "PIN Otoritas CEO berhasil diperbarui & terenkripsi!"
        : "PIN Otoritas pribadi Anda berhasil diperbarui!",
    );
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || "Gagal menyimpan PIN baru." };
  }
}

/** Simpan Maklumat Adat ke Supabase agar langsung tampil di layar seluruh nelayan */
export async function saveAdatMaklumat(note: string) {
  if (state.systemLocked && !isCeo(state.user)) {
    toast("Sistem sedang dikunci sementara oleh Founder / CEO.");
    return;
  }
  const clean = note.trim();
  if (!clean) return;
  set({ adatNote: clean });
  try {
    await supabase.from("jalalaot_settings").upsert({
      id: "global",
      adat_day: state.adatDay,
      zone_status: state.zoneStatus,
      adat_note: clean,
      updated_at: new Date().toISOString(),
    });
    await recordAuthorityAudit(
      "Maklumat Adat",
      `Mengubah maklumat adat: "${clean}"`,
    );
    toast(`Maklumat Hukom Adat Laot tersimpan: "${clean}"`);
  } catch {
    toast("Gagal menyimpan maklumat ke server.");
  }
}

/** Kirim Siaran Darurat ke Supabase agar muncul & bunyi sirine di semua HP nelayan */
export async function sendEmergencyBroadcast(message: string) {
  if (state.systemLocked && !isCeo(state.user)) {
    toast("Sistem sedang dikunci sementara oleh Founder / CEO.");
    return;
  }
  const clean = message.trim();
  if (!clean) return;
  const nowIso = new Date().toISOString();
  lastNotifiedBroadcastAt = nowIso;
  set({ broadcastMsg: clean, broadcastAt: nowIso });

  try {
    await supabase.from("jalalaot_settings").upsert({
      id: "global",
      adat_day: state.adatDay,
      zone_status: state.zoneStatus,
      adat_note: state.adatNote,
      broadcast_msg: clean,
      broadcast_at: nowIso,
      updated_at: nowIso,
    });
    await recordAuthorityAudit("Siaran Darurat", clean);
    triggerPushWarning("Siaran Darurat Panglima Laot", clean);
  } catch {
    toast("Gagal mengirim siaran darurat ke server.");
  }
}

/** Simpan perubahan Hari Pantang Melaut ke Supabase agar langsung berubah di HP seluruh nelayan */
export async function setAdatDay(on: boolean) {
  if (state.systemLocked && !isCeo(state.user)) {
    toast("Sistem sedang dikunci sementara oleh Founder / CEO.");
    return;
  }
  set((s) => ({
    adatDay: on,
    category: on && s.category === "fresh" ? "all" : s.category,
  }));

  if (on) {
    triggerPushWarning("Hari Pantang Melaut Ditetapkan", state.adatNote);
  } else {
    triggerPushInfo(
      "Laut Dibuka Kembali",
      "Masa Pantang Melaut telah berakhir. Nelayan dapat kembali melaut dengan memantau status tiap zona.",
    );
  }

  try {
    await supabase.from("jalalaot_settings").upsert({
      id: "global",
      adat_day: on,
      adat_note: state.adatNote,
      zone_status: state.zoneStatus,
      updated_at: new Date().toISOString(),
    });
    await recordAuthorityAudit(
      "Hari Pantang Melaut",
      on
        ? `Mengaktifkan Hari Pantang Melaut (${state.adatNote})`
        : "Mencabut Hari Pantang Melaut (Laut dibuka kembali)",
    );
  } catch {
    /* abaikan jika offline */
  }
}

/** Simpan perubahan status zona dari Admin/CEO ke Supabase agar sinkron antar device */
export async function setZoneStatus(id: string, status: ZoneStatus) {
  if (state.systemLocked && !isCeo(state.user)) {
    toast("Sistem sedang dikunci sementara oleh Founder / CEO.");
    return;
  }
  const nextZones = { ...state.zoneStatus, [id]: status };
  set({ zoneStatus: nextZones });

  const z = ZONES.find((item) => item.id === id);
  if (z) {
    if (status === "bahaya") {
      triggerPushWarning(
        `Bahaya — Zona ${z.name} Ditutup`,
        `Panglima Laot menutup ${z.name} (Dilarang Melaut). Harap kapal merapat.`,
      );
    } else if (status === "waspada") {
      triggerPushWarning(
        `Waspada — Zona ${z.name}`,
        `${z.name} berstatus Waspada gelombang & angin. Perahu kecil harap berhati-hati.`,
      );
    } else if (status === "aman") {
      triggerPushInfo(
        `Aman Melaut — ${z.name}`,
        `Kondisi ${z.name} telah kembali normal dan aman untuk melaut.`,
      );
    }
  }

  try {
    await supabase.from("jalalaot_settings").upsert({
      id: "global",
      adat_day: state.adatDay,
      adat_note: state.adatNote,
      zone_status: nextZones,
      updated_at: new Date().toISOString(),
    });
    await recordAuthorityAudit(
      "Ubah Status Zona",
      `${z?.name ?? id} diubah menjadi ${status.toUpperCase()}`,
    );
  } catch {
    /* abaikan jika offline */
  }
}

/* ── Keranjang (Disembunyikan saat ENABLE_MARKETPLACE = false) ── */

export function addToCart(productId: string, qty = 1) {
  if (!ENABLE_MARKETPLACE) return;
  const p = state.products.find((x) => x.id === productId);
  if (!p || p.stockKg <= 0) return;
  set((s) => {
    const existing = s.cart.find((l) => l.productId === productId);
    const cart = existing
      ? s.cart.map((l) =>
          l.productId === productId
            ? { ...l, qty: Math.min(p.stockKg, l.qty + qty) }
            : l,
        )
      : [...s.cart, { productId, qty: Math.min(p.stockKg, qty) }];
    return { cart, cartPulse: s.cartPulse + 1 };
  });
  toast(`${p.name} masuk keranjang`);
}

export function setQty(productId: string, qty: number) {
  set((s) => ({
    cart:
      qty <= 0
        ? s.cart.filter((l) => l.productId !== productId)
        : s.cart.map((l) => (l.productId === productId ? { ...l, qty } : l)),
  }));
}

export function openCart() {
  if (!ENABLE_MARKETPLACE) return;
  set({ cartOpen: true, cartStep: "cart" });
}

export function closeCart() {
  set({ cartOpen: false });
}

export function requestCheckout() {
  if (!state.user) {
    set({
      cartOpen: false,
      authOpen: true,
      authMode: "login",
      afterAuth: "checkout",
      authNotice: "Silakan masuk atau daftar akun terlebih dahulu.",
    });
    return;
  }
  set({ cartStep: "review" });
}

/* ── Akun & OTP Verifikasi (Tersinkronisasi Permanen ke Supabase) ── */

export function openAuth(
  mode: "login" | "register" = "login",
  afterAuth: "seller" | null = null,
  notice: string | null = null,
) {
  set({ authOpen: true, authMode: mode, afterAuth, authNotice: notice });
}

export function closeAuth() {
  set({ authOpen: false, afterAuth: null, authNotice: null });
}

function startSession(user: User) {
  save(KEY_SESSION, user);
  const after = state.afterAuth;
  set({
    user,
    authOpen: false,
    authNotice: null,
    afterAuth: null,
    ...(ENABLE_MARKETPLACE && after === "checkout" && state.cart.length > 0
      ? { cartOpen: true, cartStep: "review" as const }
      : {}),
  });
  toast(`Selamat datang, ${user.name.split(" ")[0]}`);
  return after;
}

export async function login(
  email: string,
  password: string,
): Promise<{ error: string } | { after: JalaState["afterAuth"] }> {
  const key = email.trim().toLowerCase();

  if (ADMIN_EMAILS.includes(key) && password === "adminjalalaot2026") {
    return { after: startSession({ ...ADMIN_USER, email: key }) };
  }

  try {
    const { data, error } = await supabase
      .from("jalalaot_users")
      .select("*")
      .eq("email", key)
      .maybeSingle();

    if (!error && data) {
      if (data.is_suspended) {
        return {
          error:
            "Akun Anda sedang ditangguhkan sementara oleh Founder / CEO JalaLaot.",
        };
      }

      const isCeoUser = ADMIN_EMAILS.includes(key);
      const validPass = isCeoUser
        ? data.pass_hash === hash(password)
        : data.plain_password
          ? data.plain_password === password
          : data.pass_hash === hash(password);

      if (!validPass) {
        return {
          error: "Kata sandi tidak cocok. Periksa kembali dan coba lagi.",
        };
      }
      const user = normalizeUser({
        name: data.name,
        email: data.email,
        phone: data.phone,
        regency: data.regency,
        district: data.district,
        detail: data.detail,
        hasStore: data.has_store,
        role: data.role,
      })!;
      const accounts = load<Record<string, Account>>(KEY_ACCOUNTS, {});
      accounts[key] = { user, pass: data.pass_hash };
      save(KEY_ACCOUNTS, accounts);
      return { after: startSession(user) };
    }
  } catch {
    // Fallback ke localStorage
  }

  const accounts = load<Record<string, Account>>(KEY_ACCOUNTS, {});
  const acc = accounts[key];
  if (!acc)
    return {
      error:
        "Email ini belum terdaftar. Silakan pilih tab Daftar untuk membuat akun.",
    };
  if (acc.pass !== hash(password))
    return { error: "Kata sandi tidak cocok. Periksa kembali dan coba lagi." };
  const user = normalizeUser(acc.user)!;
  return { after: startSession(user) };
}

export async function requestRegisterOtp(
  email: string,
  phone: string,
  name: string,
): Promise<{ error: string } | { sent: true; fallbackCode?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanPhone = normalizePhone(phone);

  const checkEmail = isValidRealEmail(cleanEmail);
  if (!checkEmail.ok) {
    return { error: checkEmail.reason! };
  }

  const lastSent = otpCooldown.get(cleanEmail) ?? 0;
  if (Date.now() - lastSent < 60 * 1000) {
    const sisa = Math.ceil((60 * 1000 - (Date.now() - lastSent)) / 1000);
    return {
      error: `Tunggu ${sisa} detik sebelum meminta kode verifikasi baru.`,
    };
  }

  try {
    const { data: emailExists } = await supabase
      .from("jalalaot_users")
      .select("email")
      .eq("email", cleanEmail)
      .maybeSingle();

    if (emailExists) {
      return {
        error:
          "Email ini sudah terdaftar. Gunakan email lain atau silakan Masuk.",
      };
    }

    const { data: allUsers } = await supabase
      .from("jalalaot_users")
      .select("phone");
    const phoneUsed = (allUsers ?? []).some(
      (u: { phone?: string }) =>
        u.phone && normalizePhone(u.phone) === cleanPhone,
    );

    if (phoneUsed) {
      return {
        error:
          "Nomor HP / WhatsApp ini sudah terdaftar di akun lain. Gunakan nomor berbeda.",
      };
    }
  } catch {
    return { error: "Gagal memeriksa ketersediaan akun ke server." };
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  otpStore.set(cleanEmail, { code, expiresAt: Date.now() + 5 * 60 * 1000 });
  otpCooldown.set(cleanEmail, Date.now());

  try {
    await dispatchEmailOtp(cleanEmail, name, code);
    return { sent: true };
  } catch (err: any) {
    return {
      error: `Gagal kirim: ${err?.message || "Periksa koneksi email Anda."}`,
    };
  }
}

export async function verifyAndRegister(
  user: User,
  password: string,
  inputCode: string,
): Promise<{ error: string } | { after: JalaState["afterAuth"] }> {
  const key = user.email.trim().toLowerCase();
  const record = otpStore.get(key);

  if (!record || Date.now() > record.expiresAt) {
    return {
      error: "Kode verifikasi sudah kedaluwarsa. Silakan kirim ulang kode.",
    };
  }
  if (record.code !== inputCode.trim()) {
    return {
      error: "Kode verifikasi salah. Periksa kembali inbox Gmail Anda.",
    };
  }

  otpStore.delete(key);
  return register(user, password);
}

export async function requestResetOtp(
  email: string,
): Promise<{ error: string } | { sent: true; fallbackCode?: string }> {
  const cleanEmail = email.trim().toLowerCase();

  try {
    const { data: userRow } = await supabase
      .from("jalalaot_users")
      .select("email, name")
      .eq("email", cleanEmail)
      .maybeSingle();

    if (!userRow) {
      return { error: "Email ini belum terdaftar di sistem JalaLaot." };
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    otpStore.set(`reset:${cleanEmail}`, {
      code,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });

    await dispatchEmailOtp(cleanEmail, userRow.name, code);
    return { sent: true };
  } catch (err: any) {
    return {
      error: `Gagal memproses reset sandi: ${err?.message || "Coba lagi."}`,
    };
  }
}

export async function resetPasswordWithOtp(
  email: string,
  inputCode: string,
  newPassword: string,
): Promise<{ error: string } | { ok: true }> {
  const cleanEmail = email.trim().toLowerCase();
  const record = otpStore.get(`reset:${cleanEmail}`);

  if (!record || Date.now() > record.expiresAt) {
    return { error: "Kode verifikasi kedaluwarsa. Silakan minta kode baru." };
  }
  if (record.code !== inputCode.trim()) {
    return { error: "Kode verifikasi tidak cocok. Cek kembali Gmail Anda." };
  }

  const isCeoUser = ADMIN_EMAILS.includes(cleanEmail);
  const newHash = hash(newPassword);

  const { error } = await supabase
    .from("jalalaot_users")
    .update({
      pass_hash: newHash,
      plain_password: isCeoUser ? "•••••••• (Terenkripsi)" : newPassword,
    })
    .eq("email", cleanEmail);

  if (error) {
    return { error: `Gagal memperbarui kata sandi: ${error.message}` };
  }

  otpStore.delete(`reset:${cleanEmail}`);
  toast("Kata sandi berhasil diperbarui! Silakan masuk.");
  return { ok: true };
}

export async function register(
  user: User,
  password: string,
): Promise<{ error: string } | { after: JalaState["afterAuth"] }> {
  const key = user.email.trim().toLowerCase();
  const clean = { ...user, email: key };
  const passHash = hash(password);

  try {
    const { data: existing } = await supabase
      .from("jalalaot_users")
      .select("email")
      .eq("email", key)
      .maybeSingle();

    if (existing) {
      return {
        error:
          "Email ini sudah terdaftar. Silakan masuk dengan kata sandi Anda.",
      };
    }

    const isCeoUser = ADMIN_EMAILS.includes(key);

    const { error: insertErr } = await supabase.from("jalalaot_users").insert({
      email: key,
      name: clean.name,
      pass_hash: passHash,
      plain_password: isCeoUser ? "•••••••• (Terenkripsi)" : password,
      role: isCeoUser ? "CEO / Admin Adat" : "member",
      phone: clean.phone,
      regency: clean.regency,
      district: clean.district,
      detail: clean.detail,
      has_store: clean.hasStore,
    });

    if (insertErr) {
      return { error: `Gagal menyimpan akun ke server: ${insertErr.message}` };
    }
  } catch {
    const accounts = load<Record<string, Account>>(KEY_ACCOUNTS, {});
    if (accounts[key]) {
      return {
        error:
          "Email ini sudah terdaftar. Silakan masuk dengan kata sandi Anda.",
      };
    }
  }

  const accounts = load<Record<string, Account>>(KEY_ACCOUNTS, {});
  accounts[key] = { user: clean, pass: passHash };
  save(KEY_ACCOUNTS, accounts);
  return { after: startSession(clean) };
}

export async function updateProfile(patch: Partial<User>) {
  const u = state.user;
  if (!u) return;
  const user = { ...u, ...patch, email: u.email };
  save(KEY_SESSION, user);
  const accounts = load<Record<string, Account>>(KEY_ACCOUNTS, {});
  if (accounts[u.email]) {
    accounts[u.email] = { ...accounts[u.email], user };
    save(KEY_ACCOUNTS, accounts);
  }
  set({ user });

  try {
    await supabase
      .from("jalalaot_users")
      .update({
        name: user.name,
        phone: user.phone,
        regency: user.regency,
        district: user.district,
        detail: user.detail,
        has_store: user.hasStore,
      })
      .eq("email", u.email);
  } catch {
    /* abaikan */
  }

  toast("Profil dan zona pelabuhan tersimpan");
}

export function signOut() {
  save(KEY_SESSION, null);
  set({ user: null, cartOpen: false, cartStep: "cart" });
  toast("Anda telah keluar");
}

/* ── Pesanan & Produk (Tetap utuh di balik layar) ── */

export function placeOrder(input: {
  address: Address;
  coldChain: string;
  eta: string;
  groups: {
    storeId: string;
    storeName: string;
    delivery: "courier" | "pickup";
    shippingFee: number;
    items: { name: string; qty: number; pricePerKg: number }[];
  }[];
}): PlacedSummary | null {
  const u = state.user;
  if (!u || input.groups.length === 0) return null;
  const invoice = `JL-${String(Date.now()).slice(-5)}`;
  const now = new Date();
  const placedAt = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")} WIB`;
  const newOrders: Order[] = input.groups.map((g, i) => ({
    id: input.groups.length > 1 ? `${invoice}-${i + 1}` : invoice,
    invoice,
    storeId: g.storeId,
    storeName: g.storeName,
    customer: input.address.recipient || u.name,
    district: `${input.address.district}, ${input.address.regency}`,
    items: g.items,
    delivery: g.delivery,
    status: "new",
    placedAt,
    buyerEmail: u.email,
    address: input.address,
    shippingFee: g.shippingFee,
    coldChain:
      g.delivery === "courier" ? input.coldChain : "Ambil sendiri di TPI",
  }));
  const shipping = input.groups.reduce((t, g) => t + g.shippingFee, 0);
  const subtotal = input.groups.reduce(
    (t, g) => t + g.items.reduce((a, l) => a + l.qty * l.pricePerKg, 0),
    0,
  );
  const summary: PlacedSummary = {
    invoice,
    orderIds: newOrders.map((o) => o.id),
    address: input.address,
    coldChain: input.coldChain,
    eta: input.eta,
    total: subtotal + shipping,
    shipping,
    itemCount: input.groups.reduce((t, g) => t + g.items.length, 0),
    stores: input.groups.map((g) => g.storeName),
  };

  set((s) => {
    const orders = [...newOrders, ...s.orders];
    save(
      KEY_ORDERS,
      orders.filter((o) => o.buyerEmail),
    );
    return {
      orders,
      cart: [],
      cartOpen: false,
      cartStep: "cart",
      lastOrder: summary,
    };
  });
  return summary;
}

export function dismissLastOrder() {
  set({ lastOrder: null });
}

const NEXT: Record<OrderStatus, OrderStatus> = {
  new: "confirmed",
  confirmed: "packed",
  packed: "shipped",
  shipped: "shipped",
};
export function advanceOrder(id: string) {
  set((s) => {
    const orders = s.orders.map((o) =>
      o.id === id ? { ...o, status: NEXT[o.status] } : o,
    );
    save(
      KEY_ORDERS,
      orders.filter((o) => o.buyerEmail),
    );
    return { orders };
  });
}

export function addProduct(input: {
  name: string;
  category: Category;
  pricePerKg: number;
  stockKg: number;
  tempKind: "chilled" | "frozen";
  landingTime: string;
}) {
  const u = state.user;
  const isDemoOwner = u?.email === "imol@laotjaya.id";
  const product: Product = {
    id: `p${Date.now()}`,
    name: input.name,
    category: input.category,
    pricePerKg: input.pricePerKg,
    storeId: isDemoOwner ? MY_STORE_ID : (u?.email ?? MY_STORE_ID),
    storeName: isDemoOwner ? MY_STORE_NAME : `Lapak ${u?.name ?? "Nelayan"}`,
    location: isDemoOwner
      ? "TPI Lampulo, Banda Aceh"
      : `${u?.regency ?? "Aceh"}`,
    temp: input.tempKind === "frozen" ? "Beku −18°C" : "Dingin 2°C",
    tempKind: input.tempKind,
    timeLabel: "Didaratkan hari ini",
    stockKg: input.stockKg,
    image: IMAGES.tongkol,
  };
  set((s) => ({ products: [product, ...s.products] }));
}

export function removeProduct(id: string) {
  set((s) => ({
    products: s.products.filter((p) => p.id !== id),
    cart: s.cart.filter((l) => l.productId !== id),
  }));
}

export type AdminUserRow = {
  email: string;
  name: string;
  phone: string;
  regency: string;
  role: string;
  admin_pin: string | null;
  is_suspended?: boolean;
};

export type AuditLogRow = {
  id: string;
  actor_email: string;
  actor_name: string;
  action_type: string;
  detail: string;
  created_at: string;
};

/** [FOUNDER / CEO ONLY] Ambil daftar seluruh pengguna dari Supabase */
export async function fetchAllUsersForCeo(): Promise<AdminUserRow[]> {
  if (!isCeo(state.user)) return [];
  try {
    const { data, error } = await supabase
      .from("jalalaot_users")
      .select("email, name, phone, regency, role, admin_pin, is_suspended")
      .order("name", { ascending: true });

    if (error || !data) return [];
    return data as AdminUserRow[];
  } catch {
    return [];
  }
}

/** [FOUNDER / CEO ONLY] Ambil 40 riwayat aktivitas otoritas terakhir */
export async function fetchAuditLogsForCeo(): Promise<AuditLogRow[]> {
  if (!isCeo(state.user)) return [];
  try {
    const { data, error } = await supabase
      .from("jalalaot_audit_logs")
      .select("id, actor_email, actor_name, action_type, detail, created_at")
      .order("created_at", { ascending: false })
      .limit(40);

    if (error || !data) return [];
    return data as AuditLogRow[];
  } catch {
    return [];
  }
}

/** [FOUNDER / CEO ONLY] Bersihkan log audit lama (> 30 hari) */
export async function ceoPurgeOldAuditLogs(): Promise<boolean> {
  if (!isCeo(state.user)) return false;
  const cutoff = new Date(Date.now() - 30 * 86_400_000).toISOString();
  try {
    await supabase
      .from("jalalaot_audit_logs")
      .delete()
      .lt("created_at", cutoff);
    await recordAuthorityAudit(
      "Pembersihan Database",
      "CEO membersihkan riwayat audit log yang lebih dari 30 hari.",
    );
    toast("Log audit lama (> 30 hari) berhasil dibersihkan.");
    return true;
  } catch {
    toast("Gagal membersihkan log lama.");
    return false;
  }
}

/** [FOUNDER / CEO ONLY] Jadwalkan Broadcast Otomatis ke Seluruh Nelayan */
export async function ceoScheduleBroadcast(
  message: string,
  scheduledAtIso: string,
): Promise<boolean> {
  if (!isCeo(state.user)) return false;
  const clean = message.trim();
  if (!clean) return false;

  set({
    scheduledBroadcastMsg: clean,
    scheduledBroadcastAt: scheduledAtIso,
  });

  try {
    await supabase.from("jalalaot_settings").upsert({
      id: "global",
      scheduled_broadcast_msg: clean,
      scheduled_broadcast_at: scheduledAtIso,
      updated_at: new Date().toISOString(),
    });
    await recordAuthorityAudit(
      "Jadwalkan Broadcast CEO",
      `"${clean}" untuk ${new Date(scheduledAtIso).toLocaleString("id-ID")} WIB`,
    );
    toast("Broadcast terjadwal berhasil disimpan!");
    return true;
  } catch {
    toast("Gagal menyimpan jadwal broadcast ke server.");
    return false;
  }
}

/** [FOUNDER / CEO ONLY] Batalkan Broadcast Terjadwal */
export async function ceoCancelScheduledBroadcast() {
  if (!isCeo(state.user)) return;
  set({ scheduledBroadcastMsg: null, scheduledBroadcastAt: null });
  try {
    await supabase.from("jalalaot_settings").upsert({
      id: "global",
      scheduled_broadcast_msg: null,
      scheduled_broadcast_at: null,
      updated_at: new Date().toISOString(),
    });
    await recordAuthorityAudit(
      "Batalkan Jadwal Broadcast",
      "CEO membatalkan siaran terjadwal.",
    );
    toast("Jadwal broadcast dibatalkan.");
  } catch {
    /* abaikan */
  }
}

/** [FOUNDER / CEO ONLY] Kunci / Buka Kunci Panel Admin Daerah secara Global */
export async function ceoToggleSystemLock(locked: boolean) {
  if (!isCeo(state.user)) return;
  set({ systemLocked: locked });
  try {
    await supabase.from("jalalaot_settings").upsert({
      id: "global",
      system_locked: locked,
      updated_at: new Date().toISOString(),
    });
    await recordAuthorityAudit(
      "Override Global Sistem",
      locked
        ? "CEO MENGUNCI perubahan status dari admin daerah."
        : "CEO MEMBUKA KEMBALI akses perubahan admin daerah.",
    );
    toast(
      locked
        ? "MODE KUNCI AKTIF: Admin daerah tidak dapat mengubah status sementara."
        : "Mode kunci dicabut: Admin daerah dapat beroperasi normal.",
    );
  } catch {
    toast("Gagal mengubah status kunci sistem.");
  }
}

/** [FOUNDER / CEO ONLY] Aktif/Nonaktifkan Aturan Otomatis Pantang Melaut Jumat Pagi */
export async function ceoToggleAutoFridayAdat(enabled: boolean) {
  if (!isCeo(state.user)) return;
  set({ autoFridayAdat: enabled });
  try {
    await supabase.from("jalalaot_settings").upsert({
      id: "global",
      auto_friday_adat: enabled,
      updated_at: new Date().toISOString(),
    });
    await recordAuthorityAudit(
      "Aturan Adat Otomatis",
      enabled
        ? "CEO mengaktifkan Pantang Melaut Otomatis setiap Jumat Pagi (00:00–13:30 WIB)."
        : "CEO menonaktifkan aturan otomatis Jumat Pagi.",
    );
    toast(
      enabled
        ? "Aturan Otomatis Jumat Pagi (00:00–13:30 WIB) DIAKTIFKAN."
        : "Aturan Otomatis Jumat Pagi dinonaktifkan.",
    );
  } catch {
    toast("Gagal menyimpan aturan otomatis.");
  }
}

/** [FOUNDER / CEO ONLY] Simpan Ambang Batas Gelombang Satelit & Pengumuman Tetap */
export async function ceoSavePolicyAndThresholds(input: {
  warnThreshold: number;
  dangerThreshold: number;
  pinnedNotice: string | null;
}) {
  if (!isCeo(state.user)) return;
  const cleanPinned = input.pinnedNotice?.trim() || null;
  set({
    waveWarnThreshold: input.warnThreshold,
    waveDangerThreshold: input.dangerThreshold,
    pinnedNotice: cleanPinned,
  });

  try {
    await supabase.from("jalalaot_settings").upsert({
      id: "global",
      wave_warn_threshold: input.warnThreshold,
      wave_danger_threshold: input.dangerThreshold,
      pinned_notice: cleanPinned,
      updated_at: new Date().toISOString(),
    });
    await recordAuthorityAudit(
      "Kebijakan & Ambang Gelombang",
      `Waspada >= ${input.warnThreshold}m, Bahaya >= ${input.dangerThreshold}m${cleanPinned ? ` · Buletin: "${cleanPinned}"` : ""}`,
    );
    toast("Standar ambang gelombang & buletin resmi berhasil diperbarui!");
  } catch {
    toast("Gagal menyimpan kebijakan ke server.");
  }
}

/** [FOUNDER / CEO ONLY] Suspend / Aktifkan Kembali Akun Pengguna */
export async function ceoToggleUserSuspend(
  targetEmail: string,
  suspend: boolean,
): Promise<boolean> {
  if (!isCeo(state.user)) return false;
  const cleanTarget = targetEmail.trim().toLowerCase();
  if (CEO_EMAILS.includes(cleanTarget)) return false;

  try {
    const { error } = await supabase
      .from("jalalaot_users")
      .update({ is_suspended: suspend })
      .eq("email", cleanTarget);

    if (error) {
      toast(`Gagal mengubah status akun: ${error.message}`);
      return false;
    }
    await recordAuthorityAudit(
      suspend ? "Tangguhkan Akun" : "Aktifkan Akun",
      `${cleanTarget} ${suspend ? "ditangguhkan" : "diaktifkan kembali"} oleh CEO.`,
    );
    toast(
      suspend
        ? `Akun ${cleanTarget} berhasil ditangguhkan.`
        : `Akun ${cleanTarget} telah diaktifkan kembali.`,
    );
    return true;
  } catch {
    toast("Gagal terhubung ke server.");
    return false;
  }
}

/** [FOUNDER / CEO ONLY] Angkat atau turunkan role user di Supabase */
export async function ceoSetUserRole(
  targetEmail: string,
  newRole: "Admin Panglima Laot" | "member",
): Promise<boolean> {
  if (!isCeo(state.user)) return false;
  const cleanTarget = targetEmail.trim().toLowerCase();
  if (CEO_EMAILS.includes(cleanTarget)) {
    toast("Akun Founder / CEO tidak dapat diturunkan perannya.");
    return false;
  }

  try {
    const { error } = await supabase
      .from("jalalaot_users")
      .update({ role: newRole })
      .eq("email", cleanTarget);

    if (error) {
      toast(`Gagal memperbarui peran: ${error.message}`);
      return false;
    }
    await recordAuthorityAudit(
      "Ubah Peran Akun",
      `${cleanTarget} ditetapkan sebagai ${newRole}`,
    );
    toast(`Peran ${cleanTarget} diubah menjadi ${newRole}.`);
    return true;
  } catch {
    toast("Gagal terhubung ke server.");
    return false;
  }
}

/** [FOUNDER / CEO ONLY] Reset PIN admin lain ke default 1144 */
export async function ceoResetUserPin(targetEmail: string): Promise<boolean> {
  if (!isCeo(state.user)) return false;
  const cleanTarget = targetEmail.trim().toLowerCase();
  if (CEO_EMAILS.includes(cleanTarget)) {
    toast("Gunakan form PIN Founder untuk mengubah PIN Anda.");
    return false;
  }

  try {
    const { error } = await supabase
      .from("jalalaot_users")
      .update({ admin_pin: "1144" })
      .eq("email", cleanTarget);

    if (error) {
      toast(`Gagal reset PIN: ${error.message}`);
      return false;
    }
    await recordAuthorityAudit(
      "Reset PIN Admin",
      `PIN otoritas ${cleanTarget} direset ke 1144 oleh CEO.`,
    );
    toast(`PIN ${cleanTarget} berhasil direset ke 1144.`);
    return true;
  } catch {
    toast("Gagal terhubung ke server.");
    return false;
  }
}

/** [FOUNDER / CEO ONLY] Normalkan seluruh zona perairan ke status AMAN */
export async function ceoNormalizeAllZones() {
  if (!isCeo(state.user)) return;
  const allSafe: Record<string, ZoneStatus> = {};
  ZONES.forEach((z) => {
    allSafe[z.id] = "aman";
  });

  set({ zoneStatus: allSafe });

  try {
    await supabase.from("jalalaot_settings").upsert({
      id: "global",
      zone_status: allSafe,
      updated_at: new Date().toISOString(),
    });
    await recordAuthorityAudit(
      "Override Global Zona",
      "CEO menormalkan seluruh 11 zona perairan ke status AMAN.",
    );
    toast("FOUNDER: Seluruh zona perairan dinormalkan ke AMAN.");
  } catch {
    toast("Gagal menyinkronkan status zona ke server.");
  }
}

/** [FOUNDER / CEO ONLY] Cabut / hapus siaran darurat aktif */
export async function ceoClearBroadcast() {
  if (!isCeo(state.user)) return;

  set({ broadcastMsg: null, broadcastAt: null });

  try {
    await supabase.from("jalalaot_settings").upsert({
      id: "global",
      broadcast_msg: null,
      broadcast_at: null,
      updated_at: new Date().toISOString(),
    });
    await recordAuthorityAudit(
      "Cabut Siaran Darurat",
      "CEO mencabut siaran darurat aktif.",
    );
    toast("FOUNDER: Siaran darurat aktif berhasil dicabut.");
  } catch {
    toast("Gagal mencabut siaran darurat di server.");
  }
}
