import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Anchor,
  CloudSun,
  Compass,
  Fish,
  Layers,
  Navigation,
  Waves,
  Wind,
  X,
} from "lucide-react";
import { set, useJala } from "./store";
import { ZONES, ZONE_STATUS_LABEL } from "./aceh";
import type { WppCode, ZoneStatus } from "./aceh";

type Effective = ZoneStatus | "pantang";
type FilterWpp = "ALL" | WppCode;

const TONE: Record<Effective, { dot: string; badge: string }> = {
  aman: {
    dot: "#10B981",
    badge: "bg-go-soft text-go",
  },
  waspada: {
    dot: "#F59E0B",
    badge: "bg-[#FDF3E1] text-[#8A5A12]",
  },
  bahaya: {
    dot: "#EF4444",
    badge: "bg-adat-soft text-adat",
  },
  pantang: {
    dot: "#EF4444",
    badge: "bg-adat-soft text-adat",
  },
};

export function useZoneStatus() {
  const s = useJala();
  return (id: string): Effective => {
    if (s.adatDay) return "pantang";
    return s.zoneStatus[id] ?? ZONES.find((z) => z.id === id)?.status ?? "aman";
  };
}

export function ZoneMapModal() {
  const s = useJala();
  const statusOf = useZoneStatus();
  const [selected, setSelected] = useState(ZONES[0].id);
  const [wppFilter, setWppFilter] = useState<FilterWpp>("ALL");
  const [showAllLabels, setShowAllLabels] = useState(true);
  const reduce = useReducedMotion();

  const filteredZones = useMemo(() => {
    if (wppFilter === "ALL") return ZONES;
    return ZONES.filter((z) => z.wpp === wppFilter);
  }, [wppFilter]);

  const zone =
    filteredZones.find((z) => z.id === selected) ??
    ZONES.find((z) => z.id === selected) ??
    filteredZones[0] ??
    ZONES[0];

  const st = statusOf(zone.id);
  const close = () => set({ mapOpen: false });

  const handleSelectZone = (id: string) => {
    setSelected(id);
    set({ selectedZoneId: id });
  };

  return (
    <AnimatePresence>
      {s.mapOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute inset-0 bg-ocean-deep/70 backdrop-blur-[2px]"
            onClick={close}
          />
          <motion.div
            role="dialog"
            aria-modal
            aria-labelledby="peta-judul"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            className="relative flex max-h-full w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line bg-mist/50 px-5 py-3.5 sm:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="peta-judul"
                    className="text-lg font-extrabold text-ink sm:text-xl"
                  >
                    Peta Navigasi &amp; Zona Tangkap Aceh
                  </h2>
                  <span className="rounded-full bg-ocean-deep px-2.5 py-0.5 text-[11px] font-bold text-white">
                    {ZONES.length} Titik Pantau · WPP-NRI 571 &amp; 572
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-muted sm:text-sm">
                  {s.adatDay
                    ? "Hari ini Hari Pantang Melaut — seluruh zona ditutup sesuai Hukom Adat Laot."
                    : "Klik titik perairan pada peta atau daftar di samping untuk melihat WPP-NRI, zona jarak kapal, dan cuaca laut."}
                </p>
              </div>
              <button
                onClick={close}
                className="shrink-0 rounded-lg p-1.5 text-muted transition-colors duration-150 hover:bg-white hover:text-ink"
                aria-label="Tutup peta"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Filter WPP + Toggle Label Peta */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-white px-5 py-2.5 sm:px-6">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ["ALL", "Semua Wilayah"],
                    ["WPP-571", "WPP-571 (Malaka & Andaman)"],
                    ["WPP-572", "WPP-572 (Samudra Hindia)"],
                    ["WPP-PD", "Perairan Darat"],
                  ] as const
                ).map(([code, label]) => {
                  const active = wppFilter === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setWppFilter(code);
                        const nextList =
                          code === "ALL"
                            ? ZONES
                            : ZONES.filter((z) => z.wpp === code);
                        if (nextList[0]) handleSelectZone(nextList[0].id);
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                        active
                          ? "bg-ocean-deep text-white shadow-xs"
                          : "bg-mist text-muted hover:bg-teal-soft hover:text-ocean-deep"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setShowAllLabels((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-mist/60 px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-mist"
              >
                <Layers className="h-3.5 w-3.5 text-ocean" />
                {showAllLabels
                  ? "Sembunyikan Label Peta"
                  : "Tampilkan Semua Label"}
              </button>
            </div>

            {/* Konten Utama Peta + Detail */}
            <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[1.2fr_1fr]">
              {/* Kolom Kiri: Peta Navigasi */}
              <div className="relative flex flex-col justify-between bg-[#091D30] p-3 text-white sm:p-5">
                <div className="mb-2 flex items-center justify-between text-[11px] text-sky-200/80">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Navigation className="h-3.5 w-3.5 text-emerald-400" />{" "}
                    RADAR MARITIM &amp; WPP-NRI ACEH
                  </span>
                  <span>02°N–06°N · 95°E–98°E</span>
                </div>

                <svg
                  viewBox="0 0 420 440"
                  className="mx-auto h-auto w-full max-w-[490px] rounded-xl border border-sky-400/20 bg-gradient-to-b from-[#0C2842] via-[#081C2E] to-[#05121F] shadow-inner"
                  role="img"
                  aria-label="Peta navigasi maritim pesisir Aceh dengan titik zona tangkap WPP-NRI"
                >
                  <defs>
                    <pattern
                      id="navGrid"
                      width="42"
                      height="40"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 42 0 L 0 0 0 40"
                        fill="none"
                        stroke="rgba(125, 211, 252, 0.07)"
                        strokeWidth="1"
                      />
                    </pattern>
                  </defs>
                  <rect width="420" height="440" fill="url(#navGrid)" />

                  {/* Garis batas visual WPP-571 (Utara/Timur) vs WPP-572 (Barat/Selatan) */}
                  <line
                    x1="52"
                    y1="56"
                    x2="18"
                    y2="24"
                    stroke="rgba(110, 231, 183, 0.35)"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                  <line
                    x1="44"
                    y1="76"
                    x2="16"
                    y2="92"
                    stroke="rgba(125, 211, 252, 0.35)"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />

                  {/* Garis kontur lepas pantai */}
                  <path
                    d="M 44 64 C 58 46, 86 48, 118 58 L 195 76 L 278 96 C 314 108, 344 136, 376 176 C 392 198, 384 226, 366 254 L 346 318 L 358 362 L 336 424 L 304 416 L 252 354 L 184 274 L 132 194 L 82 122 C 62 96, 46 82, 44 64 Z"
                    fill="none"
                    stroke="rgba(56, 189, 248, 0.14)"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />

                  {/* Daratan Semenanjung Aceh (lebih berlekuk) */}
                  <path
                    d="M 52 66 C 64 52, 88 54, 118 64 L 192 80 L 272 100 C 304 110, 332 134, 360 172 C 374 192, 368 214, 352 242 L 334 306 L 344 348 L 324 410 L 302 404 L 252 342 L 184 264 L 134 188 L 86 118 C 68 94, 54 80, 52 66 Z"
                    fill="#1D364B"
                    stroke="#4FA6CA"
                    strokeWidth="1.7"
                  />

                  {/* Pulau Weh / Sabang */}
                  <ellipse
                    cx="92"
                    cy="28"
                    rx="13"
                    ry="7.5"
                    transform="rotate(-14 92 28)"
                    fill="#1D364B"
                    stroke="#4FA6CA"
                    strokeWidth="1.5"
                  />

                  {/* Pulo Aceh (Pulo Nasi & Pulo Breueh) */}
                  <ellipse
                    cx="54"
                    cy="52"
                    rx="10"
                    ry="4.5"
                    transform="rotate(-24 54 52)"
                    fill="#1D364B"
                    stroke="#4FA6CA"
                    strokeWidth="1.4"
                  />

                  {/* Kepulauan Simeulue */}
                  <ellipse
                    cx="116"
                    cy="378"
                    rx="38"
                    ry="10"
                    transform="rotate(-35 116 378)"
                    fill="#1D364B"
                    stroke="#4FA6CA"
                    strokeWidth="1.5"
                  />

                  {/* Danau Laut Tawar (indikator danau di Aceh Tengah) */}
                  <ellipse
                    cx="244"
                    cy="220"
                    rx="11"
                    ry="6.5"
                    fill="#0E3A5D"
                    stroke="#7DD3FC"
                    strokeWidth="1.2"
                  />

                  {/* Label Wilayah & WPP (diposisikan aman agar tidak terpotong) */}
                  <text
                    x="228"
                    y="192"
                    textAnchor="middle"
                    className="fill-[#BAE6FD]/35 text-[14px] font-extrabold tracking-[0.34em]"
                  >
                    ACEH
                  </text>
                  <text
                    x="230"
                    y="32"
                    className="fill-[#6EE7B7] text-[9px] font-bold tracking-wider"
                  >
                    WPP-NRI 571 · SELAT MALAKA &amp; ANDAMAN
                  </text>
                  <text
                    x="16"
                    y="296"
                    className="fill-[#7DD3FC] text-[9px] font-bold tracking-wider"
                  >
                    WPP-NRI 572 · SAMUDRA HINDIA
                  </text>

                  {/* Lingkaran jangkauan / zona di sekitar titik yang sedang dipilih */}
                  {!reduce && (
                    <>
                      <circle
                        cx={zone.x}
                        cy={zone.y}
                        r={24}
                        fill="none"
                        stroke="rgba(125, 211, 252, 0.25)"
                        strokeWidth="1"
                        strokeDasharray="2.5 2.5"
                      />
                      <motion.circle
                        cx={zone.x}
                        cy={zone.y}
                        r={8}
                        fill={TONE[st].dot}
                        initial={{ opacity: 0.65, scale: 1 }}
                        animate={{ opacity: 0, scale: 2.7 }}
                        transition={{
                          duration: 1.7,
                          repeat: Infinity,
                          ease: "easeOut",
                        }}
                        style={{ transformOrigin: `${zone.x}px ${zone.y}px` }}
                      />
                    </>
                  )}

                  {/* Marker & Label Titik Perairan */}
                  {filteredZones.map((z) => {
                    const tone = TONE[statusOf(z.id)];
                    const active = z.id === zone.id;
                    const showText = showAllLabels || active;
                    const labelOnLeft = z.x > 290;

                    return (
                      <g
                        key={z.id}
                        onClick={() => handleSelectZone(z.id)}
                        className="cursor-pointer"
                        role="button"
                        aria-label={z.name}
                      >
                        <circle
                          cx={z.x}
                          cy={z.y}
                          r={active ? 8 : 5.5}
                          fill={tone.dot}
                          stroke="#091D30"
                          strokeWidth={active ? 2.5 : 1.6}
                        />
                        {showText && (
                          <text
                            x={labelOnLeft ? z.x - 10 : z.x + 10}
                            y={z.y + 3}
                            textAnchor={labelOnLeft ? "end" : "start"}
                            className={`select-none text-[8.5px] ${
                              active
                                ? "fill-white font-extrabold"
                                : "fill-sky-100/75 font-medium"
                            }`}
                          >
                            {z.shortLabel}
                          </text>
                        )}
                        <circle cx={z.x} cy={z.y} r={16} fill="transparent" />
                      </g>
                    );
                  })}
                </svg>

                {/* Legenda Status */}
                <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-sky-100/85">
                  {(["aman", "waspada", "bahaya"] as const).map((k) => (
                    <span key={k} className="flex items-center gap-1.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: TONE[k].dot }}
                      />
                      {ZONE_STATUS_LABEL[k]}
                    </span>
                  ))}
                </div>
              </div>

              {/* Kolom Kanan: Detail Zona & Daftar Titik */}
              <div className="flex flex-col border-t border-line lg:border-l lg:border-t-0">
                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl font-extrabold text-ink">
                      {zone.name}
                    </h3>
                    <span
                      className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${TONE[st].badge}`}
                    >
                      {ZONE_STATUS_LABEL[st]}
                    </span>
                  </div>

                  <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-muted sm:text-sm">
                    <Anchor className="h-3.5 w-3.5 shrink-0 text-ocean" />{" "}
                    {zone.area} · {zone.lhok}
                  </p>

                  {/* Metadata WPP-NRI, Zona Kapal & Fishing Ground */}
                  <div className="mt-3.5 rounded-xl border border-line bg-mist/60 p-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-extrabold text-ocean-deep">
                        {zone.wppLabel}
                      </span>
                      <span className="rounded-md bg-white px-2 py-0.5 font-bold text-ink shadow-2xs">
                        {zone.zoneBand}
                      </span>
                    </div>
                    <p className="mt-1.5 text-muted">
                      <strong className="text-ink">Armada &amp; Alat:</strong>{" "}
                      {zone.fleetAdvice}
                    </p>
                    <p className="mt-1 text-muted">
                      <strong className="text-ink">Fishing Ground:</strong>{" "}
                      {zone.fishingGrounds}
                    </p>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3.5 text-sm">
                    <Metric
                      icon={<Waves className="h-4 w-4" />}
                      label="Tinggi gelombang"
                      value={zone.wave}
                      strong
                    />
                    <Metric
                      icon={<CloudSun className="h-4 w-4" />}
                      label="Cuaca &amp; Suhu Air"
                      value={`${zone.weather} · ${zone.seaTemp}`}
                    />
                    <Metric
                      icon={<Wind className="h-4 w-4" />}
                      label="Angin &amp; Arus"
                      value={`${zone.wind} (${zone.windDirection}) · ${zone.currentSpeed}`}
                    />
                    <div>
                      <dt className="flex items-center gap-1.5 text-xs font-semibold text-muted">
                        <Fish className="h-4 w-4" /> Komoditas tangkap
                      </dt>
                      <dd className="mt-1 flex flex-wrap gap-1">
                        {zone.fish.map((f) => (
                          <span
                            key={f}
                            className="rounded bg-teal-soft px-1.5 py-0.5 text-xs font-medium text-teal"
                          >
                            {f}
                          </span>
                        ))}
                      </dd>
                    </div>
                  </dl>

                  <p
                    className={`mt-4 rounded-lg p-3 text-xs leading-relaxed sm:text-sm ${
                      st === "pantang" || st === "bahaya"
                        ? "bg-adat-soft text-ink"
                        : "bg-mist text-ink"
                    }`}
                  >
                    {st === "pantang"
                      ? "Hari Pantang Melaut (Jumat / Kenduri Laot). Seluruh nelayan dilarang turun ke laut; pelanggar dikenai sanksi adat oleh Panglima Laot."
                      : `${zone.vesselAdvice} — ${zone.note}`}
                  </p>
                </div>

                {/* Daftar Titik Perairan */}
                <ul className="mt-auto max-h-56 divide-y divide-line overflow-y-auto border-t border-line">
                  {filteredZones.map((z) => {
                    const zst = statusOf(z.id);
                    return (
                      <li key={z.id}>
                        <button
                          onClick={() => handleSelectZone(z.id)}
                          className={`flex w-full items-center justify-between gap-3 px-5 py-2.5 text-left text-sm transition-colors duration-150 hover:bg-mist sm:px-6 ${
                            z.id === zone.id
                              ? "bg-teal-soft/50 font-semibold"
                              : ""
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ background: TONE[zst].dot }}
                            />
                            <span className="truncate text-ink">{z.name}</span>
                          </div>
                          <span className="shrink-0 rounded bg-mist px-2 py-0.5 text-[11px] font-semibold text-muted">
                            {z.wpp} · {z.wave}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <p className="border-t border-line bg-mist/40 px-5 py-2.5 text-xs text-muted sm:px-6">
              Pembagian wilayah mengacu pada WPP-NRI (571 &amp; 572) &amp;
              zonasi jarak kapal; prakiraan gelombang &amp; angin disinkronkan
              dari data maritim real-time serta penetapan Panglima Laot tiap
              lhok.
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function Metric({
  icon,
  label,
  value,
  strong,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-xs font-semibold text-muted">
        {icon} {label}
      </dt>
      <dd
        className={`mt-1 ${strong ? "text-base font-extrabold text-ocean sm:text-lg" : "text-xs font-semibold text-ink sm:text-sm"}`}
      >
        {value}
      </dd>
    </div>
  );
}
