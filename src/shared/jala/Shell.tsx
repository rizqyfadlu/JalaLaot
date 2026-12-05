import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Compass,
  Fish,
  Fuel,
  Lock,
  MoonStar,
  Navigation,
  PhoneCall,
  Radio,
  RotateCcw,
  Ship,
  Waves,
  X,
} from "lucide-react";
import { Navbar } from "./Navbar";
import { AdatBanner } from "./AdatBanner";
import { CartDrawer } from "./CartDrawer";
import { AuthModal } from "./AuthModal";
import { ZoneMapModal } from "./ZoneMapModal";
import { OrderSuccess } from "./OrderSuccess";
import { Toast } from "./Toast";
import { dismissBroadcast, openAuth, useJala } from "./store";
import type { View } from "./store";
import { ZONES } from "./aceh";

class MobileSafeErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-adat-soft text-adat">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-lg font-extrabold text-ink">
            Tampilan Sedang Disegarkan
          </h1>
          <p className="mt-1.5 max-w-sm text-xs text-muted">
            Terjadi gangguan ringan saat memuat pembaruan cuaca di peramban
            ponsel Anda. Ketuk tombol di bawah untuk memuat ulang.
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              if (typeof window !== "undefined") window.location.reload();
            }}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-ocean-deep px-5 py-3 text-sm font-bold text-white"
          >
            <RotateCcw className="h-4 w-4" /> Muat Ulang JalaLaot
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Perhitungan Astronomis Fase Bulan & Estimasi Pasang Surut Harian Perairan Aceh */
function computeMoonAndTide(zoneId: string) {
  const now = new Date();
  // Referensi bulan baru astronomis (6 Jan 2000 18:14 UTC)
  const synodicMonth = 29.53058867;
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const daysSince = (now.getTime() - knownNewMoon) / 86_400_000;
  const lunarAge = ((daysSince % synodicMonth) + synodicMonth) % synodicMonth;
  const illumination = Math.round(
    ((1 - Math.cos((2 * Math.PI * lunarAge) / synodicMonth)) / 2) * 100,
  );

  let phaseName = "Bulan Sabit Awal";
  let fishOutlook = "Sedang — Ikan pelagis mulai bergerak mendekati karang.";
  let tidalRange = "Pasang Perbani (Sedang · 0,8 – 1,3 m)";

  if (lunarAge < 1.85 || lunarAge >= 27.68) {
    phaseName = "Bulan Gelap (Tilem)";
    fishOutlook =
      "Sangat Bagus — Ikan berkumpul di cahaya lampu bagan & rumpon.";
    tidalRange = "Pasang Purnama/Gelap (Tinggi · 1,4 – 2,1 m)";
  } else if (lunarAge < 6.5) {
    phaseName = "Bulan Sabit Muda";
    fishOutlook = "Bagus — Arus mulai menguat, cocok untuk pancing & jaring.";
    tidalRange = "Pasang Naik Bertahap (1,0 – 1,5 m)";
  } else if (lunarAge < 9.2) {
    phaseName = "Perbani Awal (Seperempat)";
    fishOutlook = "Tenang — Arus dasar landai, cocok untuk rawai & bubu.";
    tidalRange = "Pasang Perbani (Rendah · 0,6 – 1,0 m)";
  } else if (lunarAge < 13.8) {
    phaseName = "Bulan Cembung Awal";
    fishOutlook = "Bagus — Pergerakan tongkol & cakalang meningkat sore hari.";
    tidalRange = "Pasang Tinggi Menjelang Purnama (1,2 – 1,8 m)";
  } else if (lunarAge < 16.2) {
    phaseName = "Bulan Purnama Penuh";
    fishOutlook =
      "Arus Kencang — Waspada arus balik di selat, ikan dasar aktif.";
    tidalRange = "Pasang Purnama Maksimum (1,5 – 2,2 m)";
  } else if (lunarAge < 21.2) {
    phaseName = "Bulan Cembung Akhir";
    fishOutlook =
      "Sangat Bagus — Waktu favorit turun melaut malam hingga subuh.";
    tidalRange = "Pasang Surut Stabil (1,1 – 1,6 m)";
  } else if (lunarAge < 24.0) {
    phaseName = "Perbani Akhir";
    fishOutlook = "Tenang — Cocok untuk perahu kecil & sampan pesisir.";
    tidalRange = "Pasang Perbani (Rendah · 0,6 – 1,0 m)";
  } else {
    phaseName = "Bulan Sabit Tua";
    fishOutlook = "Bagus — Menjelang bulan gelap, tangkapan ikan karang naik.";
    tidalRange = "Pasang Naik (1,1 – 1,7 m)";
  }

  // Offset waktu pasang berdasarkan posisi pesisir (Barat/Selatan vs Utara/Timur Aceh)
  const zoneOffsetMinutes: Record<string, number> = {
    lampulo: 0,
    "pulo-aceh": -15,
    lhoknga: -20,
    sabang: 10,
    "lhokseumawe-pusong": 55,
    "idi-rayeuk": 75,
    "kuala-langsa": 90,
    meulaboh: -35,
    "aceh-selatan": -45,
    simeulue: -50,
    "danau-laut-tawar": 0,
  };

  const baseShiftMin =
    Math.round(lunarAge * 48) + (zoneOffsetMinutes[zoneId] ?? 0);
  const formatSlot = (baseHour: number) => {
    const totalMin = (((baseHour * 60 + baseShiftMin) % 1440) + 1440) % 1440;
    const hh = String(Math.floor(totalMin / 60)).padStart(2, "0");
    const mm = String(totalMin % 60).padStart(2, "0");
    return `${hh}:${mm} WIB`;
  };

  const isSpringTide =
    lunarAge < 2.5 || lunarAge > 27.0 || (lunarAge > 13.0 && lunarAge < 16.8);

  return {
    lunarAge: lunarAge.toFixed(1),
    illumination,
    phaseName,
    fishOutlook,
    tidalRange,
    slots: [
      {
        type: "Pasang Naik I",
        time: formatSlot(4),
        height: isSpringTide ? "1,8 m" : "1,2 m",
        rising: true,
      },
      {
        type: "Surut Rendah I",
        time: formatSlot(10),
        height: isSpringTide ? "0,3 m" : "0,6 m",
        rising: false,
      },
      {
        type: "Pasang Naik II",
        time: formatSlot(16),
        height: isSpringTide ? "1,9 m" : "1,3 m",
        rising: true,
      },
      {
        type: "Surut Rendah II",
        time: formatSlot(22),
        height: isSpringTide ? "0,2 m" : "0,5 m",
        rising: false,
      },
    ],
  };
}

/** Modal Khusus Member 1: Jadwal Pasang Surut Air Laut & Fase Bulan (Kalender Ikan) */
function TideAndMoonModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const s = useJala();
  if (!open) return null;

  const zone = ZONES.find((z) => z.id === s.selectedZoneId) ?? ZONES[0];
  const info = computeMoonAndTide(zone.id);
  const todayLabel = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-soft px-2.5 py-0.5 text-[11px] font-bold text-ocean-deep">
              <MoonStar className="h-3 w-3" /> Kalender Laut &amp; Astronomi
            </span>
            <h2 className="mt-1.5 text-lg font-extrabold text-ink">
              Pasang Surut &amp; Fase Bulan
            </h2>
            <p className="text-xs text-muted">
              {zone.name} · {todayLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted hover:bg-mist hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Kartu Fase Bulan & Potensi Ikan */}
        <div className="mt-4 rounded-2xl bg-gradient-to-r from-ocean-deep to-[#1B4973] p-4 text-white">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-soft">
                Fase Bulan Hari Ini (Umur {info.lunarAge} Hari)
              </p>
              <p className="mt-0.5 text-lg font-extrabold">{info.phaseName}</p>
              <p className="text-xs text-white/80">{info.tidalRange}</p>
            </div>
            <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-white/15 text-center">
              <span className="text-sm font-extrabold">
                {info.illumination}%
              </span>
              <span className="text-[10px] text-white/75">Cahaya</span>
            </div>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-xl bg-white/10 p-2.5 text-xs">
            <Fish className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <p className="text-white/95">{info.fishOutlook}</p>
          </div>
        </div>

        {/* Jadwal 4 Siklus Pasang Surut Harian */}
        <div className="mt-4">
          <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-ink">
            <Waves className="h-4 w-4 text-ocean" /> Prakiraan Siklus Pasang
            Surut ({zone.lhok})
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            {info.slots.map((slot) => (
              <div
                key={slot.type}
                className="rounded-xl border border-line bg-mist/40 p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-muted">
                    {slot.type}
                  </span>
                  {slot.rising ? (
                    <ArrowUpRight className="h-4 w-4 text-ocean" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 text-teal" />
                  )}
                </div>
                <p className="mt-1 text-base font-extrabold text-ink">
                  {slot.time}
                </p>
                <p className="text-xs font-semibold text-ocean">
                  Tinggi muka air: ±{slot.height}
                </p>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-4 rounded-xl bg-mist px-3.5 py-2.5 text-[11px] leading-relaxed text-muted">
          <strong>Catatan Pelabuhan:</strong> Perhatikan jam surut rendah saat
          keluar-masuk kuala / muara sungai dangkal agar lunas boat tidak
          kandas.
        </p>
      </div>
    </div>
  );
}

/** Modal Khusus Member 2: Kalkulator Kelayakan Kapal/BBM + 1-Tap SOS GPS */
function MemberToolkitModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const s = useJala();
  const [boatType, setBoatType] = useState<"jukung" | "motor" | "pukat">(
    "motor",
  );
  const [hours, setHours] = useState(8);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  if (!open) return null;

  const zone = ZONES.find((z) => z.id === s.selectedZoneId) ?? ZONES[0];
  const activeStatus = s.zoneStatus[zone.id] ?? zone.status;

  const maxSafeWave =
    boatType === "jukung" ? 1.0 : boatType === "motor" ? 1.75 : 2.5;
  const fuelRatePerHour =
    boatType === "jukung" ? 1.5 : boatType === "motor" ? 4.5 : 14;
  const recommendedLiters = Math.ceil(hours * fuelRatePerHour * 1.2);

  const isWaveSafe =
    !s.adatDay &&
    activeStatus !== "bahaya" &&
    zone.waveHeightNum <= maxSafeWave;

  const triggerOneTapSos = () => {
    setGpsStatus("Mengambil titik koordinat GPS kapal...");
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGpsStatus("GPS tidak didukung browser ini. Hubungi Basarnas 115.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(5);
        const lon = pos.coords.longitude.toFixed(5);
        const mapsUrl = `https://maps.google.com/?q=${lat},${lon}`;
        const text = encodeURIComponent(
          `DARURAT SOS NELAYAN JALALAOT!\nNama: ${s.user?.name ?? "Nelayan"}\nWilayah: ${s.user?.regency ?? zone.area}\nZona: ${zone.name}\nKoordinat GPS: ${lat}, ${lon}\nPeta: ${mapsUrl}\nMohon bantuan segera!`,
        );
        setGpsStatus(`Koordinat terkunci: ${lat}, ${lon}. Membuka WhatsApp...`);
        window.open(`https://wa.me/?text=${text}`, "_blank");
      },
      () => {
        setGpsStatus(
          "Izin lokasi ditolak. Aktifkan GPS HP Anda atau hubungi darurat 115.",
        );
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-soft px-2.5 py-0.5 text-[11px] font-bold text-ocean-deep">
              <Compass className="h-3 w-3" /> Bekal Melaut Member
            </span>
            <h2 className="mt-1.5 text-lg font-extrabold text-ink">
              Cek Kelayakan Boat, BBM &amp; Darurat SOS
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted hover:bg-mist hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-line bg-mist/40 p-4">
          <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-ocean-deep">
            <Ship className="h-4 w-4" /> 1. Cek Aman Ukuran Boat &amp; Cadangan
            BBM
          </p>

          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { id: "jukung", label: "Sampan / Jukung", sub: "< 3 GT" },
              { id: "motor", label: "Boat Motor", sub: "3 – 10 GT" },
              { id: "pukat", label: "Kapal Pukat", sub: "> 10 GT" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setBoatType(item.id as any)}
                className={`rounded-xl border p-2.5 text-left transition-all ${
                  boatType === item.id
                    ? "border-ocean bg-ocean-deep text-white"
                    : "border-line bg-white text-ink hover:bg-mist"
                }`}
              >
                <p className="text-xs font-bold">{item.label}</p>
                <p
                  className={`text-[10px] ${
                    boatType === item.id ? "text-white/75" : "text-muted"
                  }`}
                >
                  {item.sub}
                </p>
              </button>
            ))}
          </div>

          <div className="mt-3">
            <div className="flex justify-between text-xs font-semibold text-ink">
              <span>Lama Melaut (Pergi–Pulang)</span>
              <span>{hours} Jam</span>
            </div>
            <input
              type="range"
              min={2}
              max={24}
              step={1}
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="mt-1.5 w-full accent-ocean"
            />
          </div>

          <div
            className={`mt-3 rounded-xl p-3 text-xs ${
              isWaveSafe
                ? "border border-go/30 bg-go/10 text-go"
                : "border border-adat/30 bg-adat-soft text-adat"
            }`}
          >
            <p className="font-extrabold">
              {s.adatDay
                ? "DILARANG TURUN: Hari Pantang Melaut sedang berlaku."
                : isWaveSafe
                  ? `LAYAK MELAUT di ${zone.name} (Gelombang ${zone.wave})`
                  : `TIDAK DISARANKAN untuk ukuran boat ini di ${zone.name} (${zone.wave})`}
            </p>
            <p className="mt-1 flex items-center gap-1.5 font-semibold text-ink">
              <Fuel className="h-3.5 w-3.5 text-ocean" /> Bekal BBM disarankan:{" "}
              <strong>{recommendedLiters} Liter</strong> (sudah termasuk
              cadangan arus 20%).
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-coral/30 bg-coral/5 p-4">
          <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-coral-dark">
            <Navigation className="h-4 w-4" /> 2. Sinyal Darurat 1-Tap SOS
            (Kunci Lokasi GPS)
          </p>
          <p className="mt-1 text-xs text-muted">
            Jika mesin mati atau cuaca memburuk di tengah laut, tekan tombol ini
            untuk mengunci koordinat GPS otomatis &amp; kirim ke keluarga /
            Panglima Laot.
          </p>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={triggerOneTapSos}
              className="flex-1 rounded-xl bg-coral py-3 text-xs font-extrabold text-white shadow-sm hover:bg-coral-dark"
            >
              KIRIM KOORDINAT SOS SEKARANG
            </button>
            <a
              href="tel:115"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-4 py-3 text-xs font-extrabold text-ink hover:bg-mist"
            >
              <PhoneCall className="h-3.5 w-3.5 text-coral" /> SAR 115
            </a>
          </div>

          {gpsStatus && (
            <p className="mt-2 text-[11px] font-semibold text-ocean-deep">
              {gpsStatus}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/** Bingkai setiap layar JalaLaot: navbar, banner adat, siaran darurat, konten, footer, dan modal. */
export function Shell({
  view,
  onNavigate,
  className = "bg-white",
  children,
}: {
  view: View;
  onNavigate?: (view: View) => void;
  className?: string;
  children: React.ReactNode;
}) {
  const s = useJala();
  const [toolkitOpen, setToolkitOpen] = useState(false);
  const [tideOpen, setTideOpen] = useState(false);

  return (
    <MobileSafeErrorBoundary>
      <div className={`flex min-h-screen flex-col ${className}`}>
        <Navbar
          view={view}
          onNavigate={onNavigate}
          onOpenToolkit={() => setToolkitOpen(true)}
          onOpenTide={() => setTideOpen(true)}
        />

        {s.broadcastMsg && (
          <div
            role="alert"
            className="border-b border-coral-dark bg-coral text-white shadow-md"
          >
            <div className="mx-auto flex max-w-7xl items-start justify-between gap-3 px-4 py-3 sm:items-center sm:px-6">
              <div className="flex items-start gap-2.5 sm:items-center">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 animate-pulse items-center justify-center rounded-full bg-white/20 sm:mt-0">
                  <Radio className="h-4 w-4 text-white" />
                </span>
                <div className="text-xs sm:text-sm">
                  <span className="font-extrabold uppercase tracking-wider">
                    SIARAN DARURAT PANGLIMA LAOT
                    {s.broadcastAt
                      ? ` (${new Date(s.broadcastAt).toLocaleTimeString(
                          "id-ID",
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          },
                        )} WIB)`
                      : ""}
                    :{" "}
                  </span>
                  <span className="font-medium">{s.broadcastMsg}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => dismissBroadcast()}
                title="Tutup peringatan"
                className="shrink-0 rounded-lg bg-white/15 p-1.5 text-white transition-colors hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        <AdatBanner
          on={s.adatDay}
          note={s.adatNote}
          variant={view === "seller" ? "seller" : "buyer"}
        />

        <div className="flex-1">{children}</div>

        <footer className="mt-auto border-t border-white/10 bg-ocean-deep text-white">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-center sm:flex-row sm:px-6 sm:text-left">
            <p className="text-xs text-white/70 sm:text-sm">
              © 2026{" "}
              <strong className="font-bold text-white">JalaLaot Aceh</strong>.
              Sistem Peringatan Dini Cuaca Maritim &amp; Hukom Adat Panglima
              Laot. All Rights Reserved.
            </p>
            <p className="text-xs text-white/50">
              Pantauan Gelombang Real-Time · Banda Aceh &amp; 23 Kabupaten/Kota
            </p>
          </div>
        </footer>

        <TideAndMoonModal open={tideOpen} onClose={() => setTideOpen(false)} />
        <MemberToolkitModal
          open={toolkitOpen}
          onClose={() => setToolkitOpen(false)}
        />
        <CartDrawer />
        <AuthModal onNavigate={onNavigate} />
        <ZoneMapModal />
        <OrderSuccess onNavigate={onNavigate} />
        <Toast />
      </div>
    </MobileSafeErrorBoundary>
  );
}

export function SignInPrompt({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-soft text-teal">
        {icon}
      </span>
      <h1 className="mt-5 text-2xl font-bold text-ink">{title}</h1>
      <p className="mt-2 text-sm text-muted">{body}</p>
      <div className="mt-6 flex gap-2">
        <button
          onClick={() => openAuth("login")}
          className="rounded-lg bg-coral px-6 py-3 text-sm font-bold text-white transition-colors duration-150 hover:bg-coral-dark"
        >
          Masuk
        </button>
        <button
          onClick={() => openAuth("register")}
          className="rounded-lg border border-line bg-white px-6 py-3 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-mist"
        >
          Daftar
        </button>
      </div>
    </main>
  );
}

export function NoAccess({ onBack }: { onBack?: () => void }) {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-adat-soft text-adat">
        <Lock className="h-7 w-7" />
      </span>
      <h1 className="mt-5 text-2xl font-bold text-ink">
        Akses khusus Admin Adat
      </h1>
      <p className="mt-2 text-sm text-muted">
        Panel ini hanya dapat dibuka oleh akun admin yang ditunjuk Founder/CEO.
      </p>
      <button
        onClick={onBack}
        className="mt-6 rounded-lg bg-ocean px-6 py-3 text-sm font-bold text-white transition-colors duration-150 hover:bg-ocean-deep"
      >
        Kembali ke Beranda
      </button>
    </main>
  );
}
