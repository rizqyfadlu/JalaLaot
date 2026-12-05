//@ts-nocheck
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const ZONES_META = [
  {
    id: "lampulo",
    name: "Perairan Lampulo",
    lat: 5.59,
    lon: 95.32,
    isFreshwater: false,
  },
  {
    id: "pulo-aceh",
    name: "Perairan Pulo Aceh",
    lat: 5.74,
    lon: 95.08,
    isFreshwater: false,
  },
  {
    id: "lhoknga",
    name: "Perairan Lhoknga",
    lat: 5.46,
    lon: 95.22,
    isFreshwater: false,
  },
  {
    id: "sabang",
    name: "Sabang / Pulau Weh",
    lat: 5.9,
    lon: 95.32,
    isFreshwater: false,
  },
  {
    id: "lhokseumawe-pusong",
    name: "Perairan Pusong, Lhokseumawe",
    lat: 5.19,
    lon: 97.14,
    isFreshwater: false,
  },
  {
    id: "idi-rayeuk",
    name: "Perairan Idi Rayeuk",
    lat: 4.94,
    lon: 97.77,
    isFreshwater: false,
  },
  {
    id: "kuala-langsa",
    name: "Kuala Langsa",
    lat: 4.53,
    lon: 98.02,
    isFreshwater: false,
  },
  {
    id: "meulaboh",
    name: "Perairan Meulaboh",
    lat: 4.12,
    lon: 96.11,
    isFreshwater: false,
  },
  {
    id: "aceh-selatan",
    name: "Pulau Dua, Aceh Selatan",
    lat: 3.25,
    lon: 97.17,
    isFreshwater: false,
  },
  {
    id: "simeulue",
    name: "Kepulauan Simeulue",
    lat: 2.55,
    lon: 96.22,
    isFreshwater: false,
  },
  {
    id: "danau-laut-tawar",
    name: "Danau Laut Tawar",
    lat: 4.62,
    lon: 96.91,
    isFreshwater: true,
  },
];

type ZoneStatus = "aman" | "waspada" | "bahaya";

function interpretWeather(code: number): string {
  if (code === 0) return "Cerah";
  if (code <= 3) return "Cerah berawan";
  if (code <= 48) return "Berkabut";
  if (code <= 55) return "Gerimis";
  if (code <= 67) return "Hujan ringan";
  if (code <= 82) return "Hujan deras";
  return "Badai petir";
}

function classifyMarine(
  waveM: number,
  windKn: number,
  wCode: number,
): ZoneStatus {
  if (waveM >= 2.0 || windKn >= 22) return "bahaya";
  if (wCode >= 95 && (waveM >= 1.5 || windKn >= 18)) return "bahaya";
  if (waveM >= 1.25 || windKn >= 15 || wCode >= 61 || wCode >= 95)
    return "waspada";
  return "aman";
}

serve(async () => {
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const vapidPublicKey = Deno.env.get("VAPID_PUBLIC_KEY") || "";
    const vapidPrivateKey = Deno.env.get("VAPID_PRIVATE_KEY") || "";
    const vapidSubject =
      Deno.env.get("VAPID_SUBJECT") || "mailto:rizqyfadlu90@gmail.com";

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const autoStatuses: Record<string, ZoneStatus> = {};
    const zonesPayload: Record<string, unknown>[] = [];
    const alertZones: string[] = [];

    for (const z of ZONES_META) {
      const [marineRes, weatherRes] = await Promise.all([
        z.isFreshwater
          ? Promise.resolve(null)
          : fetch(
              `https://marine-api.open-meteo.com/v1/marine?latitude=${z.lat}&longitude=${z.lon}&current=wave_height,sea_surface_temperature,ocean_current_velocity&timezone=Asia%2FJakarta`,
            ),
        fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${z.lat}&longitude=${z.lon}&current=temperature_2m,weather_code,wind_speed_10m&wind_speed_unit=kn&timezone=Asia%2FJakarta`,
        ),
      ]);

      const marine = marineRes ? await marineRes.json() : null;
      const weather = await weatherRes.json();

      const waveM = z.isFreshwater
        ? 0.2
        : Number(marine?.current?.wave_height ?? 0.6);
      const seaTemp = z.isFreshwater
        ? 21.5
        : Number(marine?.current?.sea_surface_temperature ?? 29.0);
      const currentVel = z.isFreshwater
        ? 0.1
        : Number(marine?.current?.ocean_current_velocity ?? 0.4);
      const windKn = Math.round(weather?.current?.wind_speed_10m ?? 8);
      const wCode = Number(weather?.current?.weather_code ?? 1);
      const st = classifyMarine(waveM, windKn, wCode);

      autoStatuses[z.id] = st;
      if (st === "bahaya" || st === "waspada") {
        alertZones.push(`${z.name} (${st.toUpperCase()})`);
      }

      zonesPayload.push({
        id: z.id,
        waveHeightNum: +waveM.toFixed(2),
        wave: z.isFreshwater
          ? "0,1 – 0,3 m"
          : `${Math.max(0.2, +(waveM - 0.15).toFixed(1))} – ${(waveM + 0.25).toFixed(1)} m`,
        windKnotNum: windKn,
        wind: `${Math.max(2, windKn - 2)}–${windKn + 2} knot`,
        seaTemp: `${seaTemp.toFixed(1)}°C`,
        currentSpeed: `${(currentVel * 1.94384).toFixed(1)} knot`,
        weatherCode: wCode,
        weather: interpretWeather(wCode),
        status: st,
      });
    }

    await supabase.from("marine_weather_cache").upsert({
      id: "aceh-main",
      zones_data: zonesPayload,
      auto_statuses: autoStatuses,
      updated_at: new Date().toISOString(),
    });

    let sentCount = 0;
    if (alertZones.length > 0 && vapidPublicKey && vapidPrivateKey) {
      webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
      const { data: subs } = await supabase
        .from("jalalaot_push_subscriptions")
        .select("endpoint, p256dh, auth");

      const message = JSON.stringify({
        title: "JalaLaot — Peringatan Cuaca Laut Aceh",
        body: `Terdeteksi kondisi Waspada/Bahaya di: ${alertZones.join(", ")}. Cek sebelum melaut.`,
        url: "/",
        urgent: true,
      });

      for (const sub of subs ?? []) {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth },
            },
            message,
          );
          sentCount++;
        } catch (err: any) {
          // Hapus subscription jika endpoint sudah tidak aktif (410 Gone / 404)
          if (err?.statusCode === 410 || err?.statusCode === 404) {
            await supabase
              .from("jalalaot_push_subscriptions")
              .delete()
              .eq("endpoint", sub.endpoint);
          }
        }
      }
    }

    return new Response(JSON.stringify({ ok: true, alertZones, sentCount }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({ ok: false, error: err?.message || "Cron error" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
});
