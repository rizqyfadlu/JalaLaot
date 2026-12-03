import{R as e,ct as t,ot as n,t as r}from"./client-CW52nGGX.js";import{n as i}from"./marketplace-BX_bbjPn.js";var a=`import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Anchor,
  BellRing,
  CalendarDays,
  CheckCircle2,
  Clock,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  Gauge,
  MapPin,
  PhoneCall,
  RefreshCw,
  ShieldAlert,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  Waves,
  Wind,
} from "lucide-react";
import { Shell } from "../shared/jala/Shell";
import {
  enableMarineAlerts,
  set,
  useControls,
  useJala,
} from "../shared/jala/store";
import type { View } from "../shared/jala/store";
import {
  syncLiveMarineWeather,
  ZONES,
  ZONE_STATUS_LABEL,
} from "../shared/jala/aceh";
import type { HourlyForecast, ZoneStatus } from "../shared/jala/aceh";

type Props = {
  adatDay?: boolean;
  signedIn?: boolean;
  onNavigate?: (view: View) => void;
};

const STATUS_STYLE: Record<
  ZoneStatus | "pantang",
  { badge: string; border: string; bg: string; icon: React.ReactNode }
> = {
  aman: {
    badge: "bg-go-soft text-go",
    border: "border-go/30",
    bg: "bg-white",
    icon: <CheckCircle2 className="h-4 w-4 text-go" />,
  },
  waspada: {
    badge: "bg-[#FDF3E1] text-[#8A5A12]",
    border: "border-[#B7791F]/40",
    bg: "bg-[#FFFDF8]",
    icon: <AlertTriangle className="h-4 w-4 text-[#B7791F]" />,
  },
  bahaya: {
    badge: "bg-adat-soft text-adat",
    border: "border-adat/40",
    bg: "bg-[#FFF8F8]",
    icon: <ShieldAlert className="h-4 w-4 text-adat" />,
  },
  pantang: {
    badge: "bg-adat-soft text-adat",
    border: "border-adat/40",
    bg: "bg-[#FFF8F8]",
    icon: <Anchor className="h-4 w-4 text-adat" />,
  },
};

function WeatherSymbol({
  code,
  className = "h-5 w-5",
}: {
  code: number;
  className?: string;
}) {
  if (code === 0) return <Sun className={\`\${className} text-amber-400\`} />;
  if (code <= 3) return <CloudSun className={\`\${className} text-amber-300\`} />;
  if (code <= 48) return <CloudFog className={\`\${className} text-slate-300\`} />;
  if (code <= 55)
    return <CloudDrizzle className={\`\${className} text-sky-300\`} />;
  if (code <= 82) return <CloudRain className={\`\${className} text-sky-400\`} />;
  return <CloudLightning className={\`\${className} text-amber-400\`} />;
}

export default function App({ adatDay, signedIn, onNavigate }: Props) {
  useControls({ adatDay, signedIn });
  const s = useJala();

  const [, setTick] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(() =>
    new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  );

  const refreshWeather = async () => {
    setRefreshing(true);
    try {
      const liveStatuses = await syncLiveMarineWeather();
      if (Object.keys(liveStatuses).length > 0) {
        set((prev) => ({
          zoneStatus: { ...liveStatuses, ...prev.zoneStatus },
        }));
      }
      setLastSyncedAt(
        new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
      setTick((t) => t + 1);
    } finally {
      setRefreshing(false);
    }
  };

  // Sinkronisasi otomatis setiap pergantian jam (+1 jam real-time) & saat load
  useEffect(() => {
    refreshWeather();

    let hourlyInterval: ReturnType<typeof setInterval>;
    const now = new Date();
    const msUntilNextHour =
      (60 - now.getMinutes()) * 60 * 1000 - now.getSeconds() * 1000 + 2000;

    const firstTimeout = setTimeout(() => {
      refreshWeather();
      hourlyInterval = setInterval(refreshWeather, 60 * 60 * 1000);
    }, msUntilNextHour);

    return () => {
      clearTimeout(firstTimeout);
      if (hourlyInterval) clearInterval(hourlyInterval);
    };
  }, []);

  const getEffectiveStatus = (id: string): ZoneStatus | "pantang" => {
    if (s.adatDay) return "pantang";
    return s.zoneStatus[id] ?? ZONES.find((z) => z.id === id)?.status ?? "aman";
  };

  const activeZone = ZONES.find((z) => z.id === s.selectedZoneId) ?? ZONES[0];
  const activeStatus = getEffectiveStatus(activeZone.id);
  const alertZones = ZONES.filter((z) => {
    const st = getEffectiveStatus(z.id);
    return st === "bahaya" || st === "waspada";
  });

  const tmr = activeZone.tomorrow ?? {
    dateLabel: "Besok Pagi – Malam",
    waveRange: "0,5 – 1,0 m",
    windRange: "8–12 knot",
    weather: "Cerah berawan",
    status: "aman" as const,
    advice:
      "Cuaca besok terpantau bersahabat. Nelayan dapat menyiapkan perbekalan & es untuk turun melaut besok.",
    hourly: activeZone.hourly,
  };

  const tel = activeZone.telemetry;

  return (
    <Shell view="buyer" onNavigate={onNavigate}>
      {/* Hero: Sistem Informasi Cuaca & Keselamatan Pelayaran Nelayan */}
      <section className="bg-ocean-deep text-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-teal-soft">
                <Compass className="h-3.5 w-3.5" /> Sistem Peringatan Dini &
                Navigasi Cuaca Maritim Aceh
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-4xl">
                Cek Gelombang & Angin Laut Sebelum Lepas Jangkar.
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-white/80 sm:text-base">
                Pantau tinggi gelombang permukaan laut, kecepatan angin (knot),
                prakiraan cuaca per jam, serta ketetapan Hari Pantang Melaut
                dari Panglima Laot di seluruh perairan Aceh.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => enableMarineAlerts()}
                className="inline-flex items-center gap-2 rounded-xl bg-coral px-4 py-3 text-sm font-bold text-white shadow-lg transition-colors hover:bg-coral-dark"
              >
                <BellRing className="h-4 w-4" />
                {s.alertsEnabled
                  ? "Notifikasi Cuaca Aktif"
                  : "Aktifkan Peringatan Dini HP"}
              </button>
              <button
                onClick={() => set({ mapOpen: true })}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-white/20"
              >
                Buka Peta Zona Laut
              </button>
            </div>
          </div>

          {/* Peringatan Dini Cuaca Buruk Real-Time */}
          {!s.adatDay && alertZones.length > 0 && (
            <div className="mt-6 flex flex-col gap-3 rounded-xl border border-coral/40 bg-coral/15 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-coral" />
                <div className="text-sm">
                  <p className="font-bold text-white">
                    Peringatan Dini Cuaca Laut ({alertZones.length} Wilayah
                    Perairan)
                  </p>
                  <p className="mt-0.5 text-xs text-white/85">
                    Kondisi gelombang tinggi / angin kencang terdeteksi di:{" "}
                    <strong>
                      {alertZones
                        .map((z) => \`\${z.name} (\${z.wave}, \${z.wind})\`)
                        .join(" · ")}
                    </strong>
                    .
                  </p>
                </div>
              </div>
              <button
                onClick={() => set({ selectedZoneId: alertZones[0].id })}
                className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-ocean-deep hover:bg-white/90"
              >
                Lihat Detail
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Konten Utama: Pemilih Lhok + Detail Cuaca Laut & Prakiraan Per Jam */}
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-7 sm:px-6">
        {/* Pilihan 6 Wilayah Perairan Aceh */}
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-ink sm:text-lg">
              Pilih Wilayah Perairan / Lhok
            </h2>
            <button
              type="button"
              onClick={refreshWeather}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ocean transition-colors hover:bg-mist disabled:opacity-60"
            >
              <RefreshCw
                className={\`h-3.5 w-3.5 \${refreshing ? "animate-spin" : ""}\`}
              />
              Diperbarui {lastSyncedAt} WIB (Auto +1 Jam)
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ZONES.map((z) => {
              const st = getEffectiveStatus(z.id);
              const style = STATUS_STYLE[st];
              const selected = z.id === activeZone.id;
              return (
                <button
                  key={z.id}
                  onClick={() => set({ selectedZoneId: z.id })}
                  className={\`flex flex-col rounded-xl border p-4 text-left transition-all \${style.bg} \${
                    selected
                      ? "ring-2 ring-ocean " + style.border
                      : "border-line hover:border-ocean/40"
                  }\`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-ink">{z.name}</p>
                      <p className="text-xs text-muted">{z.area}</p>
                    </div>
                    <span
                      className={\`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold \${style.badge}\`}
                    >
                      {style.icon}
                      {st === "pantang"
                        ? "Pantang"
                        : st === "aman"
                          ? "Aman"
                          : st === "waspada"
                            ? "Waspada"
                            : "Bahaya"}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 border-t border-line/70 pt-3 text-xs">
                    <div>
                      <span className="text-muted">Gelombang</span>
                      <p className="font-bold text-ocean">{z.wave}</p>
                    </div>
                    <div>
                      <span className="text-muted">Angin</span>
                      <p className="font-bold text-ink">{z.wind}</p>
                    </div>
                    <div>
                      <span className="text-muted">Cuaca</span>
                      <p className="truncate font-semibold text-ink">
                        {z.weather}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Panel Detail Zona Terpilih */}
        <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-line bg-mist/60 p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-extrabold text-ink sm:text-2xl">
                  {activeZone.name}
                </h2>
                <span
                  className={\`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold \${STATUS_STYLE[activeStatus].badge}\`}
                >
                  {STATUS_STYLE[activeStatus].icon}
                  {ZONE_STATUS_LABEL[activeStatus]}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                <Anchor className="h-4 w-4 text-ocean" /> {activeZone.lhok} ·{" "}
                {activeZone.area}
              </p>
            </div>

            <a
              href={\`tel:\${activeZone.emergencyPhone.replace(/-/g, "")}\`}
              className="inline-flex items-center gap-2 self-start rounded-xl border border-adat/30 bg-adat-soft px-4 py-2.5 text-xs font-bold text-adat transition-colors hover:bg-adat hover:text-white sm:self-auto"
            >
              <PhoneCall className="h-4 w-4" /> Posko Darurat Lhok:{" "}
              {activeZone.emergencyPhone}
            </a>
          </div>

          <div className="space-y-6 p-5 sm:p-6">
            {/* 6 Parameter Utama Maritim */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <MetricBox
                icon={<Waves className="h-4 w-4 text-ocean" />}
                label="Gelombang Permukaan"
                value={activeZone.wave}
                sub="Tinggi signifikan"
              />
              <MetricBox
                icon={<Wind className="h-4 w-4 text-teal" />}
                label="Kecepatan Angin"
                value={activeZone.wind}
                sub={\`Arah \${activeZone.windDirection}\`}
              />
              <MetricBox
                icon={<CloudSun className="h-4 w-4 text-coral" />}
                label="Kondisi Cuaca"
                value={activeZone.weather}
                sub="Perairan terbuka"
              />
              <MetricBox
                icon={<Thermometer className="h-4 w-4 text-ocean" />}
                label="Suhu Permukaan Laut"
                value={activeZone.seaTemp}
                sub="Sea Surface Temp"
              />
              <MetricBox
                icon={<Compass className="h-4 w-4 text-teal" />}
                label="Kecepatan Arus"
                value={activeZone.currentSpeed}
                sub="Arus permukaan"
              />
              <MetricBox
                icon={<Anchor className="h-4 w-4 text-ink" />}
                label="Potensi Tangkapan"
                value={activeZone.fish[0]}
                sub={activeZone.fish.slice(1).join(", ")}
              />
            </div>

            {/* Rekomendasi Keselamatan Kapal */}
            <div
              className={\`rounded-xl border p-4 text-sm \${
                activeStatus === "bahaya" || activeStatus === "pantang"
                  ? "border-adat/30 bg-adat-soft text-ink"
                  : activeStatus === "waspada"
                    ? "border-[#B7791F]/30 bg-[#FDF3E1] text-ink"
                    : "border-go/30 bg-go-soft text-ink"
              }\`}
            >
              <p className="font-bold">
                {activeStatus === "pantang"
                  ? "Ketetapan Hukom Adat Laot (Pantang Melaut):"
                  : "Rekomendasi Kelayakan Melaut:"}
              </p>
              <p className="mt-1 leading-relaxed">
                {activeStatus === "pantang"
                  ? "Seluruh nelayan dilarang turun ke laut hari ini sesuai keputusan Panglima Laot. Pelanggaran dikenakan sanksi adat."
                  : \`\${activeZone.vesselAdvice} \${activeZone.note}\`}
              </p>
            </div>

            {/* Ramalan 24 Jam Per 1 Jam Penuh (Mulai dari Sekarang) dengan Kurva Suhu/Gelombang ala HyperOS */}
            <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#1C4D7D] via-[#26649E] to-[#173E66] p-5 text-white shadow-md">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-sky-200" />
                  <h3 className="text-sm font-bold sm:text-base">
                    Ramalan 24 Jam Per 1 Jam — {activeZone.name}
                  </h3>
                </div>
                <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-sky-100">
                  Mulai Sekarang · Geser ke samping →
                </span>
              </div>

              <HourlyCurveScroller
                items={activeZone.hourly}
                adatDay={s.adatDay}
              />
            </div>

            {/* Ramalan 5 Hari + Bento Telemetri ala HyperOS */}
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Kiri (5 Kolom): Ramalan 5 Hari */}
              <div className="rounded-2xl bg-gradient-to-b from-[#235C94] to-[#1A4673] p-5 text-white shadow-md lg:col-span-5">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-sky-200" />
                    <h3 className="text-sm font-bold sm:text-base">
                      Ramalan 5 Hari
                    </h3>
                  </div>
                  <span className="text-[11px] text-sky-200">
                    {activeZone.name}
                  </span>
                </div>

                <div className="divide-y divide-white/15">
                  {activeZone.daily5.map((d, idx) => {
                    const effSt = s.adatDay ? "pantang" : d.status;
                    const barPct = Math.min(
                      100,
                      Math.max(22, Math.round((d.maxWave / 2.5) * 100)),
                    );
                    return (
                      <div
                        key={d.dateIso}
                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="w-20 shrink-0">
                          <p className="text-sm font-bold">{d.dayName}</p>
                          <p className="text-[11px] text-sky-200">
                            {d.dateShort}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <WeatherSymbol
                            code={d.weatherCode}
                            className="h-5 w-5"
                          />
                          <span
                            className={\`rounded-full px-2 py-0.5 text-[10px] font-bold \${
                              effSt === "aman"
                                ? "bg-emerald-400/25 text-emerald-100"
                                : effSt === "waspada"
                                  ? "bg-amber-400/30 text-amber-100"
                                  : "bg-rose-500/35 text-rose-100"
                            }\`}
                          >
                            {effSt === "pantang"
                              ? "Pantang"
                              : effSt === "aman"
                                ? "Aman"
                                : effSt === "waspada"
                                  ? "Waspada"
                                  : "Bahaya"}
                          </span>
                        </div>

                        <div className="flex flex-1 items-center justify-end gap-2 text-xs font-bold tabular-nums">
                          <span className="text-sky-200">
                            {d.minWave.toFixed(1)}m
                          </span>
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/20">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-sky-300 via-amber-300 to-orange-400"
                              style={{ width: \`\${barPct}%\` }}
                            />
                          </div>
                          <span>{d.maxWave.toFixed(1)}m</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Kanan (7 Kolom): 6 Kartu Bento Telemetri (UV, Kelembapan, Terasa Seperti, Kompas Angin, Senja, Tekanan) */}
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:col-span-7">
                {/* 1. UV */}
                <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#2B6CB0] to-[#1E4E8C] p-4 text-white shadow-sm">
                  <div>
                    <p className="text-xs font-medium text-sky-200">UV</p>
                    <p className="mt-1 text-lg font-extrabold">{tel.uvLabel}</p>
                  </div>
                  <div className="mt-3 flex justify-end">
                    <div className="relative flex h-14 w-14 items-center justify-center">
                      <svg viewBox="0 0 36 36" className="h-14 w-14 -rotate-90">
                        <defs>
                          <linearGradient
                            id="uvGrad"
                            x1="0"
                            y1="0"
                            x2="1"
                            y2="1"
                          >
                            <stop offset="0%" stopColor="#4ADE80" />
                            <stop offset="50%" stopColor="#FACC15" />
                            <stop offset="100%" stopColor="#F43F5E" />
                          </linearGradient>
                        </defs>
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="rgba(255,255,255,0.2)"
                          strokeWidth="3.5"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="url(#uvGrad)"
                          strokeWidth="3.5"
                          strokeDasharray={\`\${Math.min(88, Math.max(18, (tel.uvIndex / 11) * 88))} 88\`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="absolute text-sm font-extrabold">
                        {tel.uvIndex}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. Kelembapan */}
                <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#2B6CB0] to-[#1E4E8C] p-4 text-white shadow-sm">
                  <div>
                    <p className="text-xs font-medium text-sky-200">
                      Kelembapan
                    </p>
                    <p className="mt-1 text-lg font-extrabold">
                      {tel.humidity}%
                    </p>
                  </div>
                  <div className="mt-3 flex justify-end">
                    <div className="relative flex h-14 w-14 items-center justify-center">
                      <svg viewBox="0 0 36 36" className="h-14 w-14 -rotate-90">
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="rgba(255,255,255,0.2)"
                          strokeWidth="3.5"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#38BDF8"
                          strokeWidth="3.5"
                          strokeDasharray={\`\${(tel.humidity / 100) * 88} 88\`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <Droplets className="absolute h-4 w-4 text-sky-200" />
                    </div>
                  </div>
                </div>

                {/* 3. Terasa Seperti */}
                <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#2B6CB0] to-[#1E4E8C] p-4 text-white shadow-sm">
                  <div>
                    <p className="text-xs font-medium text-sky-200">
                      Terasa seperti
                    </p>
                    <p className="mt-1 text-lg font-extrabold">
                      {tel.feelsLike}°C
                    </p>
                    <p className="text-[11px] text-sky-200">
                      Suhu udara {tel.airTemp}°C
                    </p>
                  </div>
                  <div className="mt-3 flex justify-end">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-amber-300/70 bg-white/10">
                      <Thermometer className="h-5 w-5 text-amber-300" />
                    </div>
                  </div>
                </div>

                {/* 4. Kompas Arah & Kecepatan Angin */}
                <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#2B6CB0] to-[#1E4E8C] p-4 text-white shadow-sm">
                  <div>
                    <p className="text-xs font-medium text-sky-200">
                      {activeZone.windDirection}
                    </p>
                    <p className="mt-1 text-lg font-extrabold">
                      {activeZone.windKnotNum} knot
                    </p>
                  </div>
                  <div className="mt-3 flex justify-end">
                    <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-white/25 bg-white/10 text-[9px] font-bold text-sky-200">
                      <span className="absolute top-0.5">U</span>
                      <span className="absolute bottom-0.5">S</span>
                      <span className="absolute left-1">B</span>
                      <span className="absolute right-1">T</span>
                      <div
                        className="h-8 w-0.5 bg-gradient-to-t from-white/40 to-amber-300 transition-transform duration-500"
                        style={{ transform: \`rotate(\${tel.windDeg}deg)\` }}
                      />
                    </div>
                  </div>
                </div>

                {/* 5. Terbit & Senja (Matahari) */}
                <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#2B6CB0] to-[#1E4E8C] p-4 text-white shadow-sm">
                  <div>
                    <p className="text-xs font-medium text-sky-200">Senja</p>
                    <p className="mt-1 text-lg font-extrabold">{tel.sunset}</p>
                  </div>
                  <div className="mt-2">
                    <svg viewBox="0 0 100 38" className="h-9 w-full">
                      <path
                        d="M 8 32 Q 50 2 92 32"
                        fill="none"
                        stroke="#FBBF24"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <circle cx="66" cy="18" r="4" fill="#FDE047" />
                    </svg>
                    <div className="flex justify-between text-[10px] text-sky-200">
                      <span className="inline-flex items-center gap-0.5">
                        <Sunrise className="h-3 w-3" /> {tel.sunrise}
                      </span>
                      <span className="inline-flex items-center gap-0.5">
                        <Sunset className="h-3 w-3" /> {tel.sunset}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 6. Tekanan Udara */}
                <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#2B6CB0] to-[#1E4E8C] p-4 text-white shadow-sm">
                  <div>
                    <p className="text-xs font-medium text-sky-200">Tekanan</p>
                    <p className="mt-1 text-lg font-extrabold">
                      {tel.pressureHpa}
                    </p>
                    <p className="text-[11px] text-sky-200">hPa / mbar</p>
                  </div>
                  <div className="mt-3 flex justify-end">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-sky-300/70 bg-white/10">
                      <Gauge className="h-5 w-5 text-sky-200" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Prakiraan Cuaca Besok Lengkap Per 1 Jam + Identitas Zona Jelas */}
            <div className="rounded-2xl border border-line bg-mist p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-md bg-ocean/10 px-2.5 py-1 text-xs font-bold text-ocean">
                    <MapPin className="h-3.5 w-3.5" />
                    {activeZone.name} · {activeZone.lhok}
                  </div>
                  <p className="mt-2 text-sm font-extrabold uppercase tracking-wider text-ink">
                    Persiapan Melaut — {tmr.dateLabel}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Prediksi gelombang, angin & jadwal cuaca per 1 jam penuh
                    (00:00 – 23:00 WIB) untuk merencanakan keberangkatan besok
                    di <strong>{activeZone.name}</strong>
                  </p>
                </div>
                <span
                  className={\`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold \${
                    s.adatDay
                      ? "bg-adat-soft text-adat"
                      : tmr.status === "aman"
                        ? "bg-go-soft text-go"
                        : tmr.status === "waspada"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-adat-soft text-adat"
                  }\`}
                >
                  {s.adatDay
                    ? "Pantang Melaut"
                    : tmr.status === "aman"
                      ? "Besok Aman Melaut"
                      : tmr.status === "waspada"
                        ? "Besok Waspada"
                        : "Besok Bahaya"}
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-line bg-white px-4 py-3">
                  <p className="text-[11px] text-muted">
                    Estimasi Gelombang Besok ({activeZone.name})
                  </p>
                  <p className="mt-0.5 text-base font-extrabold text-ocean">
                    {tmr.waveRange}
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-white px-4 py-3">
                  <p className="text-[11px] text-muted">
                    Kecepatan Angin Besok
                  </p>
                  <p className="mt-0.5 text-base font-extrabold text-ink">
                    {tmr.windRange}
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-white px-4 py-3">
                  <p className="text-[11px] text-muted">Cuaca Umum Besok</p>
                  <p className="mt-0.5 text-base font-extrabold text-ink">
                    {tmr.weather}
                  </p>
                </div>
              </div>

              {/* Jadwal Prakiraan Besok Per 1 Jam Penuh */}
              {tmr.hourly && tmr.hourly.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-xs font-bold text-ink">
                    Rincian Prakiraan Besok Per 1 Jam ({activeZone.name}):
                  </p>
                  <div className="flex gap-2.5 overflow-x-auto pb-2">
                    {tmr.hourly.map((h, idx) => {
                      const effSt = s.adatDay ? "pantang" : h.status;
                      const stObj = STATUS_STYLE[effSt];
                      return (
                        <div
                          key={idx}
                          className={\`w-28 shrink-0 rounded-xl border p-3 \${stObj.border} \${stObj.bg}\`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-ocean">
                              {h.time} WIB
                            </span>
                            {stObj.icon}
                          </div>
                          <p className="mt-1.5 text-sm font-extrabold text-ink">
                            {h.waveM} m
                          </p>
                          <p className="text-[11px] font-semibold text-teal">
                            {h.windKn} knot · {h.tempC}°
                          </p>
                          <p className="mt-0.5 truncate text-[10px] text-muted">
                            {h.weather}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <p className="mt-3 text-xs font-medium text-ink/85">
                Rekomendasi Persiapan:{" "}
                <span className="font-normal text-muted">{tmr.advice}</span>
              </p>
            </div>
          </div>
        </section>
      </main>
    </Shell>
  );
}

/** Komponen Scroller Prakiraan Per 1 Jam dengan Kurva SVG Halus ala HyperOS */
function HourlyCurveScroller({
  items,
  adatDay,
}: {
  items: HourlyForecast[];
  adatDay: boolean;
}) {
  const colW = 76;
  const width = Math.max(items.length * colW, 300);
  const height = 54;

  const temps = items.map((x) => x.tempC);
  const minT = Math.min(...temps);
  const maxT = Math.max(...temps);
  const span = Math.max(1, maxT - minT);

  const points = items.map((item, idx) => {
    const x = idx * colW + colW / 2;
    const norm = (item.tempC - minT) / span;
    const y = height - 12 - norm * (height - 26);
    return { x, y };
  });

  const pathD = points.reduce((acc, pt, idx, arr) => {
    if (idx === 0) return \`M \${pt.x} \${pt.y}\`;
    const prev = arr[idx - 1];
    const cx = (prev.x + pt.x) / 2;
    return \`\${acc} C \${cx} \${prev.y}, \${cx} \${pt.y}, \${pt.x} \${pt.y}\`;
  }, "");

  return (
    <div className="overflow-x-auto pb-2">
      <div style={{ width: \`\${width}px\` }} className="relative">
        {/* Baris Angka Suhu di atas kurva */}
        <div className="flex">
          {items.map((item, idx) => (
            <div
              key={\`t-\${idx}\`}
              style={{ width: \`\${colW}px\` }}
              className="text-center text-xs font-extrabold text-white"
            >
              {item.tempC}°
            </div>
          ))}
        </div>

        {/* Kurva Grafik Halus SVG */}
        <svg
          width={width}
          height={height}
          viewBox={\`0 0 \${width} \${height}\`}
          className="overflow-visible"
        >
          <path
            d={pathD}
            fill="none"
            stroke="#FBBF24"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {points.map((pt, idx) => (
            <g key={\`pt-\${idx}\`}>
              {items[idx]?.isNow && (
                <line
                  x1={pt.x}
                  y1={pt.y}
                  x2={pt.x}
                  y2={height}
                  stroke="rgba(255,255,255,0.45)"
                  strokeDasharray="2 2"
                />
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={items[idx]?.isNow ? 4.5 : 3}
                fill={items[idx]?.isNow ? "#FFFFFF" : "#FBBF24"}
                stroke="#1C4D7D"
                strokeWidth="1.5"
              />
            </g>
          ))}
        </svg>

        {/* Baris Ikon Cuaca + Gelombang + Angin + Jam */}
        <div className="flex">
          {items.map((item, idx) => {
            const effSt = adatDay ? "pantang" : item.status;
            return (
              <div
                key={\`c-\${idx}\`}
                style={{ width: \`\${colW}px\` }}
                className={\`flex flex-col items-center rounded-xl py-2 text-center transition-colors \${
                  item.isNow ? "bg-white/15 ring-1 ring-white/30" : ""
                }\`}
              >
                <WeatherSymbol code={item.weatherCode} className="h-5 w-5" />
                <span className="mt-1.5 text-[11px] font-extrabold text-sky-100">
                  {item.waveM} m
                </span>
                <span className="text-[10px] font-medium text-sky-200/90">
                  {item.windKn} knot
                </span>
                <span
                  className={\`mt-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold \${
                    effSt === "aman"
                      ? "bg-emerald-400/25 text-emerald-100"
                      : effSt === "waspada"
                        ? "bg-amber-400/30 text-amber-100"
                        : "bg-rose-500/35 text-rose-100"
                  }\`}
                >
                  {effSt === "pantang"
                    ? "Pantang"
                    : effSt === "aman"
                      ? "Aman"
                      : effSt === "waspada"
                        ? "Waspada"
                        : "Bahaya"}
                </span>
                <span
                  className={\`mt-1.5 text-[11px] \${
                    item.isNow
                      ? "font-extrabold text-white"
                      : "font-medium text-sky-200"
                  }\`}
                >
                  {item.dayTag ?? item.time}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function MetricBox({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-xl border border-line bg-mist/40 p-3.5">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-muted">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <p className="mt-1.5 text-base font-extrabold text-ink sm:text-lg">
        {value}
      </p>
      <p className="mt-0.5 truncate text-[11px] text-muted">{sub}</p>
    </div>
  );
}
`,o=t(n(),1),s=t(r(),1),c=e(),l=Object.assign({"./index.tsx":i}),u=Object.assign({"./index.tsx":a}),d=typeof window<`u`&&window.parent!==window;if(d){let e=Object.entries(u).map(([e,t])=>({path:e.slice(2),code:t}));JSON.stringify(e)!==void 0&&window.parent.postMessage({type:`mp:frames-bundle`,files:e},`*`)}function f(){m();let e=l[`./index.tsx`]?.default,t=p(h(window.location.pathname,`/frames/`));return e?(0,c.jsx)(e,{...t}):(0,c.jsx)(g,{})}function p(e){let[t,n]=(0,o.useState)({});return(0,o.useEffect)(()=>{let t=t=>{let r=t.data;r&&r.type===`mp:frame-props`&&(e===null||r.frameId===e)&&n(r.props&&typeof r.props==`object`?r.props:{})};return window.addEventListener(`message`,t),d&&window.parent.postMessage({type:`mp:frame-props-request`,frameId:e},`*`),()=>window.removeEventListener(`message`,t)},[e]),t}function m(){(0,o.useEffect)(()=>{if(!d)return;let e=``,t=()=>{let t=document.elementFromPoint(2,2),n=``;for(;t;){let e=getComputedStyle(t).backgroundColor;if(e&&e!==`transparent`&&!/rgba\(.*,\s*0\)$/.test(e)){n=e;break}t=t.parentElement}n||=`#ffffff`,n!==e&&(e=n,window.parent.postMessage({type:`mp:frames-background`,color:n},`*`))};t();let n=window.setInterval(t,1e3);return()=>window.clearInterval(n)},[])}function h(e,t){let n=e.lastIndexOf(t);if(n===-1)return null;let r=e.slice(n+t.length).split(`/`)[0];if(!r)return null;try{return decodeURIComponent(r)}catch{return r}}function g(){return(0,c.jsx)(`div`,{"data-mp-placeholder":!0,className:`min-h-full w-full bg-slate-50`})}var _=document.getElementById(`root`);_&&s.createRoot(_).render((0,c.jsx)(f,{}));