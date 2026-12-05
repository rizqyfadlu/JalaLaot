import React, { useEffect, useState } from "react";
import {
  Activity,
  Anchor,
  ArrowLeft,
  Ban,
  BarChart3,
  BellRing,
  CalendarClock,
  CheckCircle2,
  Copy,
  Crown,
  Download,
  FileSignature,
  FileText,
  KeyRound,
  Lock,
  MessageCircle,
  Radio,
  RefreshCw,
  RotateCcw,
  Satellite,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Trash2,
  Unlock,
  UserCheck,
  UserMinus,
  Users,
  Volume2,
} from "lucide-react";
import { Shell } from "../shared/jala/Shell";
import {
  ceoCancelScheduledBroadcast,
  ceoClearBroadcast,
  ceoNormalizeAllZones,
  ceoPurgeOldAuditLogs,
  ceoResetUserPin,
  ceoSavePolicyAndThresholds,
  ceoScheduleBroadcast,
  ceoSetUserRole,
  ceoToggleAutoFridayAdat,
  ceoToggleSystemLock,
  ceoToggleUserSuspend,
  fetchAllUsersForCeo,
  fetchAuditLogsForCeo,
  isCeo,
  playMarineAlarm,
  sendEmergencyBroadcast,
  setZoneStatus,
  showSystemBarNotification,
  toast,
  updateMyAdminPin,
  useControls,
  useJala,
  verifyAdminPin,
} from "../shared/jala/store";
import type { AdminUserRow, AuditLogRow, View } from "../shared/jala/store";
import { ZONES } from "../shared/jala/aceh";
import type { ZoneStatus } from "../shared/jala/aceh";
// @ts-ignore - file konfigurasi JS di folder src
import { supabase } from "../supabaseClient";

type Props = {
  adatDay?: boolean;
  signedIn?: boolean;
  onNavigate?: (view: View) => void;
};

type PushSubRow = {
  regency: string | null;
  user_email: string | null;
  updated_at: string;
};

type CeoTab = "command" | "broadcast" | "analytics" | "users";

export default function PanelCeoFounder({
  adatDay,
  signedIn,
  onNavigate,
}: Props) {
  useControls({ adatDay, signedIn });
  const s = useJala();
  const allowed = isCeo(s.user);

  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [pinLoading, setPinLoading] = useState(false);
  const [pinError, setPinError] = useState("");
  const [activeTab, setActiveTab] = useState<CeoTab>("command");

  const [newPin, setNewPin] = useState("");
  const [savingPin, setSavingPin] = useState(false);

  const [usersList, setUsersList] = useState<AdminUserRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);
  const [pushSubs, setPushSubs] = useState<PushSubRow[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [syncingEdge, setSyncingEdge] = useState(false);
  const [dbLatencyMs, setDbLatencyMs] = useState<number | null>(null);

  // Pencarian user & state Broadcast Terjadwal / Instan
  const [userSearch, setUserSearch] = useState("");
  const [ceoBroadcastMsg, setCeoBroadcastMsg] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");

  // State Kebijakan Ambang Gelombang & Buletin Tetap
  const [warnThr, setWarnThr] = useState("1.25");
  const [dangerThr, setDangerThr] = useState("2.0");
  const [pinnedInput, setPinnedInput] = useState("");

  // State Generator Surat Maklumat Resmi
  const [maklumatTitle, setMaklumatTitle] = useState(
    "HIMBAUAN WASPADA GELOMBANG TINGGI & ANGIN KENCANG PERAIRAN ACEH",
  );
  const [maklumatBody, setMaklumatBody] = useState(
    "Sehubungan dengan pantauan satelit maritim JalaLaot, seluruh pawang dan nelayan diimbau memeriksa kelengkapan jaket pelampung serta memantau status zona sebelum bertolak dari kuala.",
  );

  useEffect(() => {
    setWarnThr(String(s.waveWarnThreshold));
    setDangerThr(String(s.waveDangerThreshold));
    setPinnedInput(s.pinnedNotice ?? "");
  }, [s.waveWarnThreshold, s.waveDangerThreshold, s.pinnedNotice]);

  useEffect(() => {
    if (!allowed) {
      setUnlocked(false);
      setPin("");
      onNavigate?.("buyer");
    }
  }, [allowed, onNavigate]);

  const loadCeoDashboardData = async () => {
    if (!allowed) return;
    setLoadingUsers(true);
    const t0 = performance.now();
    try {
      const [list, logs, subsRes] = await Promise.all([
        fetchAllUsersForCeo(),
        fetchAuditLogsForCeo(),
        supabase
          .from("jalalaot_push_subscriptions")
          .select("regency, user_email, updated_at")
          .order("updated_at", { ascending: false }),
      ]);
      setDbLatencyMs(Math.round(performance.now() - t0));
      setUsersList(list);
      setAuditLogs(logs);
      setPushSubs((subsRes.data ?? []) as PushSubRow[]);
    } catch {
      setDbLatencyMs(null);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    if (unlocked && allowed) {
      loadCeoDashboardData();
    }
  }, [unlocked, allowed]);

  const verifyPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinLoading(true);
    setPinError("");
    try {
      const res = await verifyAdminPin(s.user?.email, pin);
      if (res.ok) {
        setUnlocked(true);
        setPin("");
        toast("Akses Eksekutif Founder / CEO aktif.");
      } else {
        setPinError(res.error ?? "PIN Founder / CEO salah.");
      }
    } finally {
      setPinLoading(false);
    }
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPin(true);
    try {
      const res = await updateMyAdminPin(newPin);
      if (res.ok) {
        setNewPin("");
        loadCeoDashboardData();
      } else if (res.error) {
        toast(res.error);
      }
    } finally {
      setSavingPin(false);
    }
  };

  const triggerManualSatelliteSync = async () => {
    setSyncingEdge(true);
    try {
      const { error } = await supabase.functions.invoke("sync-marine", {
        body: { manualByCeo: true },
      });
      if (error) {
        toast(`Gagal memicu satelit: ${error.message}`);
      } else {
        playMarineAlarm(false, true);
        toast(
          "Sinkronisasi satelit cuaca & evaluasi push berhasil dijalankan!",
        );
        loadCeoDashboardData();
      }
    } catch {
      toast("Tidak dapat menjangkau Edge Function sync-marine.");
    } finally {
      setSyncingEdge(false);
    }
  };

  const runSirenDryTest = async () => {
    playMarineAlarm(true, true);
    await showSystemBarNotification(
      "TES SIRINE CEO — JalaLaot Aceh",
      "Simulasi alarm darurat, getaran ponsel, dan notifikasi sistem berhasil.",
    );
    toast("Simulasi sirine & notifikasi sistem dijalankan di perangkat Anda!");
  };

  const handleBroadcastSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ceoBroadcastMsg.trim()) return;
    if (scheduleTime) {
      const ok = await ceoScheduleBroadcast(
        ceoBroadcastMsg,
        new Date(scheduleTime).toISOString(),
      );
      if (ok) {
        setCeoBroadcastMsg("");
        setScheduleTime("");
        loadCeoDashboardData();
      }
    } else {
      await sendEmergencyBroadcast(ceoBroadcastMsg);
      setCeoBroadcastMsg("");
      loadCeoDashboardData();
    }
  };

  const exportExecutiveCsv = () => {
    const lines = [
      [
        "Tipe",
        "Nama / Aktor",
        "Email",
        "Wilayah / Aksi",
        "Detail / Peran",
      ].join(","),
      ...usersList.map((u) =>
        [
          "AKUN",
          `"${u.name}"`,
          u.email,
          `"${u.regency || "Aceh"}"`,
          `"${u.role || "member"}${u.is_suspended ? " (SUSPENDED)" : ""}"`,
        ].join(","),
      ),
      ...auditLogs.map((l) =>
        [
          "AUDIT",
          `"${l.actor_name}"`,
          l.actor_email,
          `"${l.action_type}"`,
          `"${l.detail.replace(/"/g, "'")}"`,
        ].join(","),
      ),
    ];

    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `JalaLaot-Executive-Report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Laporan Eksekutif CSV berhasil diunduh.");
  };

  const generatedLetter = `MAKLUMAT RESMI KESELAMATAN PELAYARAN JALALAOT ACEH
Nomor: JL-CEO/${new Date().getFullYear()}/${String(new Date().getMonth() + 1).padStart(2, "0")}/${String(new Date().getDate()).padStart(2, "0")}
Tanggal: ${new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}

PERIHAL: ${maklumatTitle.toUpperCase()}

Assalamu'alaikum Warahmatullahi Wabarakatuh.
${maklumatBody}

Status Hari Pantang Melaut: ${s.adatDay ? "AKTIF (DILARANG MELAUT)" : "TIDAK AKTIF (MELAUT DIIZINKAN)"}
Pantauan Zona Waspada/Bahaya: ${
    ZONES.filter((z) => (s.zoneStatus[z.id] ?? z.status) !== "aman")
      .map((z) => z.name)
      .join(", ") || "Seluruh 11 Zona Terpantau Aman"
  }

Demikian maklumat ini disampaikan untuk menjadi pedoman bersama seluruh Panglima Laot Lhok dan nelayan Aceh.
Wassalamu'alaikum Warahmatullahi Wabarakatuh.

Tertanda,
${s.user?.name ?? "Founder / CEO"}
Founder & CEO Sistem Informasi Maritim JalaLaot Aceh`;

  if (!allowed) {
    return (
      <Shell view="ceo" onNavigate={onNavigate}>
        <div className="mx-auto max-w-md px-4 py-20 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-900">
            <Crown className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-ink">
            Area Eksekutif Founder / CEO
          </h1>
          <p className="mt-2 text-sm text-muted">
            Halaman ini hanya dapat diakses oleh akun Founder / CEO JalaLaot.
          </p>
          <button
            onClick={() => onNavigate?.("buyer")}
            className="mt-6 rounded-xl bg-ocean-deep px-5 py-2.5 text-sm font-bold text-white hover:bg-ocean"
          >
            Kembali ke Beranda
          </button>
        </div>
      </Shell>
    );
  }

  const totalAdmin = usersList.filter((u) =>
    u.role?.toLowerCase().includes("admin"),
  ).length;
  const totalMember = Math.max(0, usersList.length - totalAdmin);
  const dangerZonesCount = ZONES.filter(
    (z) => (s.zoneStatus[z.id] ?? z.status) !== "aman",
  ).length;

  // Hitung distribusi wilayah kabupaten/kota user
  const regencyCounts = usersList.reduce<Record<string, number>>((acc, u) => {
    const key = (u.regency || "Aceh").trim();
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});
  const topRegencies = Object.entries(regencyCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const filteredUsers = userSearch.trim()
    ? usersList.filter(
        (u) =>
          u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
          u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
          (u.regency ?? "").toLowerCase().includes(userSearch.toLowerCase()),
      )
    : usersList;

  return (
    <Shell view="ceo" onNavigate={onNavigate}>
      <div className="mx-auto max-w-5xl px-4 py-7 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => onNavigate?.("buyer")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali ke beranda cuaca laut
          </button>
          <button
            onClick={() => onNavigate?.("admin")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-bold text-ocean hover:bg-mist"
          >
            <ShieldCheck className="h-3.5 w-3.5" /> Buka Panel Panglima Laot
          </button>
        </div>

        {!unlocked ? (
          <div className="mx-auto max-w-md rounded-2xl border-2 border-amber-300 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400 text-amber-950">
              <Crown className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-xl font-extrabold text-ink">
              Ruang Kendali Founder / CEO
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              Masukkan PIN Founder terenkripsi ({s.user?.name}) untuk membuka
              pusat komando, matriks 11 zona, audit log otoritas, dan override
              global JalaLaot.
            </p>

            <form onSubmit={verifyPin} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-ink">
                  PIN Founder / CEO
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Masukkan 4–6 digit PIN Anda"
                  className="w-full rounded-xl border border-line px-4 py-3 text-sm font-bold tracking-widest focus:border-amber-500 focus:outline-none"
                />
              </div>

              {pinError && (
                <p className="rounded-lg bg-adat-soft px-3 py-2 text-xs font-semibold text-adat">
                  {pinError}
                </p>
              )}

              <button
                type="submit"
                disabled={pinLoading}
                className="w-full rounded-xl bg-ocean-deep py-3 text-sm font-bold text-white transition-colors hover:bg-ocean disabled:opacity-60"
              >
                {pinLoading
                  ? "Memverifikasi PIN Founder..."
                  : "Buka Ruang Kendali Founder"}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header Eksekutif */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-ocean-deep via-[#143757] to-[#1E4E79] p-6 text-white sm:flex-row sm:items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-300 px-3 py-1 text-xs font-extrabold text-amber-950">
                  <Crown className="h-3.5 w-3.5" /> Founder / CEO —{" "}
                  {s.user?.name}
                </span>
                <h1 className="mt-2.5 text-2xl font-extrabold">
                  Pusat Kendali Eksekutif JalaLaot
                </h1>
                <p className="mt-1 text-sm text-white/80">
                  Komando satelit cuaca, matriks 11 zona, aturan adat otomatis,
                  audit otoritas, dan manajemen akun Aceh.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={exportExecutiveCsv}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-300 px-3.5 py-2 text-xs font-extrabold text-amber-950 hover:bg-amber-200"
                >
                  <Download className="h-3.5 w-3.5" /> Export CSV
                </button>
                <button
                  onClick={() => setUnlocked(false)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 px-4 py-2 text-xs font-bold text-white hover:bg-white/10"
                >
                  <Lock className="h-3.5 w-3.5" /> Kunci Ruang
                </button>
              </div>
            </div>

            {/* 4 Kartu Metrik Eksekutif */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-line bg-white p-5">
                <p className="text-xs font-semibold text-muted">
                  Total Akun Terdaftar
                </p>
                <p className="mt-1 text-2xl font-extrabold text-ink">
                  {usersList.length} Akun
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-white p-5">
                <p className="text-xs font-semibold text-muted">
                  Admin Panglima Laot
                </p>
                <p className="mt-1 text-2xl font-extrabold text-ocean">
                  {totalAdmin} Otoritas
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-white p-5">
                <p className="text-xs font-semibold text-muted">
                  HP Nelayan Siaga Push
                </p>
                <p className="mt-1 text-2xl font-extrabold text-go">
                  {pushSubs.length} Perangkat
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-white p-5">
                <p className="text-xs font-semibold text-muted">
                  Zona Waspada / Bahaya
                </p>
                <p
                  className={`mt-1 text-2xl font-extrabold ${
                    dangerZonesCount > 0 ? "text-coral" : "text-go"
                  }`}
                >
                  {dangerZonesCount} / {ZONES.length} Zona
                </p>
              </div>
            </div>

            {/* Navigasi Tab Eksekutif (Rapi di HP maupun Desktop) */}
            <div className="flex gap-2 overflow-x-auto rounded-2xl border border-line bg-white p-2">
              {[
                {
                  id: "command",
                  label: "Komando & 11 Zona",
                  icon: <Satellite className="h-4 w-4" />,
                },
                {
                  id: "broadcast",
                  label: "Siaran & Surat Maklumat",
                  icon: <FileSignature className="h-4 w-4" />,
                },
                {
                  id: "analytics",
                  label: "Analitik & Audit Log",
                  icon: <BarChart3 className="h-4 w-4" />,
                },
                {
                  id: "users",
                  label: "Otoritas & Keamanan",
                  icon: <Users className="h-4 w-4" />,
                },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id as CeoTab)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                    activeTab === t.id
                      ? "bg-ocean-deep text-white shadow-sm"
                      : "text-muted hover:bg-mist hover:text-ink"
                  }`}
                >
                  {t.icon}
                  {t.label}
                </button>
              ))}
            </div>

            {/* ==================== TAB 1: KOMANDO & MATRIKS 11 ZONA ==================== */}
            {activeTab === "command" && (
              <div className="space-y-6">
                {/* Override Global & Infrastruktur */}
                <div className="rounded-2xl border border-line bg-white p-6">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="text-base font-extrabold text-ink">
                        Override Global &amp; Tombol Darurat Sistem
                      </h2>
                      <p className="mt-0.5 text-xs text-muted">
                        Kendali tertinggi CEO atas satelit cuaca, kunci admin
                        daerah, dan simulasi sirine nasional.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={syncingEdge}
                        onClick={triggerManualSatelliteSync}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-teal px-3.5 py-2 text-xs font-bold text-white hover:bg-teal/90 disabled:opacity-60"
                      >
                        <Satellite
                          className={`h-3.5 w-3.5 ${syncingEdge ? "animate-spin" : ""}`}
                        />
                        {syncingEdge
                          ? "Menarik Satelit..."
                          : "Tarik Satelit & Push"}
                      </button>
                      <button
                        type="button"
                        onClick={runSirenDryTest}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-mist px-3.5 py-2 text-xs font-bold text-ink hover:bg-teal-soft"
                      >
                        <Volume2 className="h-3.5 w-3.5 text-ocean" /> Tes
                        Sirine Lokal
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await ceoNormalizeAllZones();
                          loadCeoDashboardData();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-ocean-deep px-3.5 py-2 text-xs font-bold text-white hover:bg-ocean"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Normalkan 11 Zona
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await ceoClearBroadcast();
                          loadCeoDashboardData();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-coral px-3.5 py-2 text-xs font-bold text-white hover:bg-coral-dark"
                      >
                        <Radio className="h-3.5 w-3.5" /> Cabut Siaran
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await ceoToggleSystemLock(!s.systemLocked);
                          loadCeoDashboardData();
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white ${
                          s.systemLocked
                            ? "bg-adat hover:bg-adat/90"
                            : "bg-slate-700 hover:bg-slate-800"
                        }`}
                      >
                        {s.systemLocked ? (
                          <>
                            <Unlock className="h-3.5 w-3.5" /> Buka Kunci Admin
                          </>
                        ) : (
                          <>
                            <ShieldAlert className="h-3.5 w-3.5" /> Kunci Panel
                            Daerah
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Inspektor Kesehatan Infrastruktur */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-line bg-mist/40 p-3.5 text-xs sm:grid-cols-4">
                    <div>
                      <p className="text-[11px] text-muted">Supabase Cloud</p>
                      <p className="mt-0.5 flex items-center gap-1 font-bold text-go">
                        <Activity className="h-3.5 w-3.5" />{" "}
                        {dbLatencyMs !== null
                          ? `Terhubung (${dbLatencyMs} ms)`
                          : "Siaga"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted">
                        Aturan Jumat Pagi
                      </p>
                      <p className="mt-0.5 font-bold text-ink">
                        {s.autoFridayAdat ? "Otomatis Aktif" : "Manual"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted">Ambang Gelombang</p>
                      <p className="mt-0.5 font-bold text-ocean">
                        ≥{s.waveWarnThreshold}m / ≥{s.waveDangerThreshold}m
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted">Otoritas Daerah</p>
                      <p
                        className={`mt-0.5 font-bold ${
                          s.systemLocked ? "text-adat" : "text-go"
                        }`}
                      >
                        {s.systemLocked ? "Terkunci oleh CEO" : "Aktif Normal"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Aturan Otomatis Jumat & Ambang Gelombang */}
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="rounded-2xl border border-line bg-white p-6">
                    <div className="flex items-center gap-2">
                      <Anchor className="h-4 w-4 text-ocean" />
                      <h3 className="text-sm font-extrabold text-ink">
                        Otomatisasi Hukom Adat Jumat Pagi
                      </h3>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      Jika diaktifkan, sistem otomatis menetapkan status{" "}
                      <strong>Pantang Melaut</strong> setiap hari Jumat pukul
                      00:00 hingga 13:30 WIB tanpa perlu ditekan manual.
                    </p>
                    <button
                      type="button"
                      onClick={async () => {
                        await ceoToggleAutoFridayAdat(!s.autoFridayAdat);
                        loadCeoDashboardData();
                      }}
                      className={`mt-4 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white ${
                        s.autoFridayAdat
                          ? "bg-go hover:bg-go/90"
                          : "bg-ocean-deep hover:bg-ocean"
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {s.autoFridayAdat
                        ? "Status: Otomatis Jumat Pagi AKTIF"
                        : "Aktifkan Otomatis Jumat Pagi"}
                    </button>
                  </div>

                  <div className="rounded-2xl border border-line bg-white p-6">
                    <div className="flex items-center gap-2">
                      <Sliders className="h-4 w-4 text-teal" />
                      <h3 className="text-sm font-extrabold text-ink">
                        Standar Ambang Gelombang &amp; Buletin Beranda
                      </h3>
                    </div>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await ceoSavePolicyAndThresholds({
                          warnThreshold: Number(warnThr) || 1.25,
                          dangerThreshold: Number(dangerThr) || 2.0,
                          pinnedNotice: pinnedInput,
                        });
                        loadCeoDashboardData();
                      }}
                      className="mt-3 space-y-3"
                    >
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="text-[11px] font-bold text-muted">
                            Batas Waspada (m)
                          </label>
                          <input
                            type="number"
                            step="0.05"
                            value={warnThr}
                            onChange={(e) => setWarnThr(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-line px-3 py-2 text-xs font-bold"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-muted">
                            Batas Bahaya (m)
                          </label>
                          <input
                            type="number"
                            step="0.05"
                            value={dangerThr}
                            onChange={(e) => setDangerThr(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-line px-3 py-2 text-xs font-bold"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-muted">
                          Catatan Buletin Resmi CEO (Opsional)
                        </label>
                        <input
                          value={pinnedInput}
                          onChange={(e) => setPinnedInput(e.target.value)}
                          placeholder="Contoh: Pastikan jaket pelampung & lampu navigasi siap..."
                          className="mt-1 w-full rounded-xl border border-line px-3 py-2 text-xs"
                        />
                      </div>
                      <button
                        type="submit"
                        className="rounded-xl bg-ocean-deep px-4 py-2 text-xs font-bold text-white hover:bg-ocean"
                      >
                        Simpan Kebijakan CEO
                      </button>
                    </form>
                  </div>
                </div>

                {/* Matriks Cepat 11 Zona Perairan Aceh */}
                <div className="rounded-2xl border border-line bg-white p-6">
                  <h2 className="text-base font-extrabold text-ink">
                    Matriks Kontrol Cepat 11 Zona Perairan Aceh
                  </h2>
                  <p className="mt-0.5 text-xs text-muted">
                    Ubah status keselamatan pelayaran per wilayah secara instan
                    dari ruang CEO.
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {ZONES.map((z) => {
                      const current = s.zoneStatus[z.id] ?? z.status;
                      return (
                        <div
                          key={z.id}
                          className="flex flex-col justify-between gap-2.5 rounded-xl border border-line bg-mist/30 p-3.5"
                        >
                          <div>
                            <p className="text-sm font-bold text-ink">
                              {z.name}
                            </p>
                            <p className="text-[11px] text-muted">
                              {z.wave} · Angin {z.wind}
                            </p>
                          </div>
                          <div className="flex gap-1.5">
                            {(
                              ["aman", "waspada", "bahaya"] as ZoneStatus[]
                            ).map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={async () => {
                                  await setZoneStatus(z.id, st);
                                  loadCeoDashboardData();
                                }}
                                className={`flex-1 rounded-lg py-1.5 text-[11px] font-bold capitalize transition-all ${
                                  current === st
                                    ? st === "aman"
                                      ? "bg-go text-white"
                                      : st === "waspada"
                                        ? "bg-[#B7791F] text-white"
                                        : "bg-adat text-white"
                                    : "border border-line bg-white text-muted hover:text-ink"
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ==================== TAB 2: SIARAN & SURAT MAKLUMAT RESMI ==================== */}
            {activeTab === "broadcast" && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-line bg-white p-6">
                  <div className="flex items-center gap-2">
                    <CalendarClock className="h-4 w-4 text-coral" />
                    <h2 className="text-base font-extrabold text-ink">
                      Siaran Eksekutif &amp; Broadcast Terjadwal
                    </h2>
                  </div>
                  <p className="mt-0.5 text-xs text-muted">
                    Kosongkan jadwal untuk mengirim siaran darurat detik ini
                    juga, atau pilih tanggal &amp; jam tayang otomatis.
                  </p>

                  <form
                    onSubmit={handleBroadcastSubmit}
                    className="mt-3 flex flex-col gap-3 sm:flex-row"
                  >
                    <input
                      value={ceoBroadcastMsg}
                      onChange={(e) => setCeoBroadcastMsg(e.target.value)}
                      placeholder="Isi pesan pengumuman / peringatan dini CEO..."
                      className="flex-1 rounded-xl border border-line px-4 py-2.5 text-sm focus:border-ocean focus:outline-none"
                    />
                    <input
                      type="datetime-local"
                      value={scheduleTime}
                      onChange={(e) => setScheduleTime(e.target.value)}
                      className="rounded-xl border border-line px-3 py-2.5 text-xs font-semibold text-ink focus:border-ocean focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-coral px-5 py-2.5 text-xs font-bold text-white hover:bg-coral-dark"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {scheduleTime ? "Jadwalkan Siaran" : "Kirim Sekarang"}
                    </button>
                  </form>

                  {s.scheduledBroadcastMsg && s.scheduledBroadcastAt && (
                    <div className="mt-3 flex flex-col justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs sm:flex-row sm:items-center">
                      <div>
                        <span className="font-extrabold text-amber-950">
                          TERJADWAL (
                          {new Date(s.scheduledBroadcastAt).toLocaleString(
                            "id-ID",
                          )}
                          ):{" "}
                        </span>
                        <span className="text-amber-900">
                          {s.scheduledBroadcastMsg}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => ceoCancelScheduledBroadcast()}
                        className="self-start rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-adat shadow-sm hover:bg-adat-soft sm:self-auto"
                      >
                        Batalkan Jadwal
                      </button>
                    </div>
                  )}
                </div>

                {/* Generator Surat Maklumat Resmi Panglima Laot / CEO */}
                <div className="rounded-2xl border border-line bg-white p-6">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FileSignature className="h-4 w-4 text-ocean" />
                      <div>
                        <h2 className="text-base font-extrabold text-ink">
                          Generator Surat Maklumat Resmi (Siap Sebar WhatsApp)
                        </h2>
                        <p className="text-xs text-muted">
                          Susun surat edaran resmi lengkap dengan nomor surat
                          &amp; status zona terkini untuk diteruskan ke grup
                          Panglima Laot.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(generatedLetter);
                        toast(
                          "Teks Maklumat Resmi berhasil disalin ke clipboard!",
                        );
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-ocean-deep px-3.5 py-2 text-xs font-bold text-white hover:bg-ocean"
                    >
                      <Copy className="h-3.5 w-3.5" /> Salin Maklumat
                    </button>
                  </div>

                  <div className="mt-4 space-y-3">
                    <input
                      value={maklumatTitle}
                      onChange={(e) => setMaklumatTitle(e.target.value)}
                      className="w-full rounded-xl border border-line px-3.5 py-2 text-xs font-bold"
                    />
                    <textarea
                      rows={3}
                      value={maklumatBody}
                      onChange={(e) => setMaklumatBody(e.target.value)}
                      className="w-full rounded-xl border border-line px-3.5 py-2 text-xs"
                    />
                    <pre className="whitespace-pre-wrap rounded-xl border border-line bg-mist/50 p-4 font-mono text-[11px] leading-relaxed text-ink">
                      {generatedLetter}
                    </pre>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== TAB 3: ANALITIK WILAYAH & AUDIT LOG ==================== */}
            {activeTab === "analytics" && (
              <div className="space-y-6">
                {/* Sebaran Demografi Nelayan per Kabupaten/Kota */}
                <div className="rounded-2xl border border-line bg-white p-6">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-ocean" />
                    <h2 className="text-base font-extrabold text-ink">
                      Sebaran Akun Nelayan per Kabupaten / Kota Aceh
                    </h2>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {topRegencies.length === 0 ? (
                      <p className="text-xs text-muted">
                        Belum ada data sebaran wilayah.
                      </p>
                    ) : (
                      topRegencies.map(([reg, count]) => {
                        const pct = Math.max(
                          8,
                          Math.round(
                            (count / Math.max(1, usersList.length)) * 100,
                          ),
                        );
                        return (
                          <div key={reg} className="space-y-1">
                            <div className="flex justify-between text-xs font-bold">
                              <span className="text-ink">{reg}</span>
                              <span className="text-ocean">{count} Akun</span>
                            </div>
                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-mist">
                              <div
                                className="h-full rounded-full bg-ocean"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {pushSubs.length > 0 && (
                    <div className="mt-5 rounded-xl border border-line bg-mist/40 p-3.5">
                      <p className="flex items-center gap-1.5 text-xs font-bold text-ink">
                        <BellRing className="h-3.5 w-3.5 text-go" /> Perangkat
                        Push 24/7 Terdaftar ({pushSubs.length}):
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {pushSubs.slice(0, 14).map((sub, idx) => (
                          <span
                            key={idx}
                            className="rounded-lg border border-line bg-white px-2.5 py-1 text-[11px] font-semibold text-ink"
                          >
                            {sub.regency || "Aceh"}
                            {sub.user_email
                              ? ` (${sub.user_email.split("@")[0]})`
                              : ""}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Audit Log & Riwayat Otoritas */}
                <div className="rounded-2xl border border-line bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-ocean" />
                      <div>
                        <h2 className="text-base font-extrabold text-ink">
                          Audit Log &amp; Riwayat Otoritas Panglima Laot
                        </h2>
                        <p className="text-xs text-muted">
                          Rekam jejak otomatis setiap keputusan otoritas di
                          seluruh Aceh.
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await ceoPurgeOldAuditLogs();
                          if (ok) loadCeoDashboardData();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-bold text-adat hover:bg-adat-soft"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Bersihkan &gt;30 Hari
                      </button>
                      <button
                        type="button"
                        onClick={loadCeoDashboardData}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-bold text-ink hover:bg-mist"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${loadingUsers ? "animate-spin" : ""}`}
                        />{" "}
                        Segarkan
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 max-h-80 divide-y divide-line overflow-y-auto rounded-xl border border-line">
                    {auditLogs.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-muted">
                        Belum ada catatan aktivitas otoritas yang terekam.
                      </p>
                    ) : (
                      auditLogs.map((log) => (
                        <div
                          key={log.id}
                          className="flex flex-col justify-between gap-1 px-4 py-3 text-xs sm:flex-row sm:items-center"
                        >
                          <div>
                            <span className="rounded-md bg-teal-soft px-2 py-0.5 text-[10px] font-extrabold text-ocean-deep">
                              {log.action_type}
                            </span>{" "}
                            <strong className="text-ink">
                              {log.actor_name}
                            </strong>{" "}
                            <span className="text-muted">
                              ({log.actor_email})
                            </span>
                            <p className="mt-1 font-medium text-ink">
                              {log.detail}
                            </p>
                          </div>
                          <span className="shrink-0 text-[11px] text-muted">
                            {new Date(log.created_at).toLocaleString("id-ID", {
                              day: "2-digit",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}{" "}
                            WIB
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ==================== TAB 4: MANAJEMEN OTORITAS & KEAMANAN PIN ==================== */}
            {activeTab === "users" && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-line bg-white p-6">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="text-base font-extrabold text-ink">
                        Manajemen Otoritas Admin &amp; Daftar Pengguna (
                        {totalMember} Nelayan)
                      </h2>
                      <p className="mt-0.5 text-xs text-muted">
                        Angkat Admin Panglima Laot, hubungi WhatsApp langsung,
                        reset PIN, atau tangguhkan akun bermasalah.
                      </p>
                    </div>

                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted" />
                      <input
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Cari nama, email, wilayah..."
                        className="w-full rounded-xl border border-line py-2 pl-8 pr-3 text-xs focus:border-ocean focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-4 overflow-hidden rounded-xl border border-line">
                    <div className="flex items-center justify-between border-b border-line bg-mist/60 px-4 py-2.5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                        <Users className="h-4 w-4 text-ocean" /> Database Akun
                        Supabase ({filteredUsers.length})
                      </span>
                      <span className="text-[11px] text-muted">
                        PIN Founder terenkripsi otomatis
                      </span>
                    </div>

                    <div className="divide-y divide-line">
                      {filteredUsers.length === 0 ? (
                        <p className="px-4 py-6 text-center text-xs text-muted">
                          {loadingUsers
                            ? "Memuat data pengguna dari Supabase..."
                            : "Tidak ada akun yang cocok dengan pencarian."}
                        </p>
                      ) : (
                        filteredUsers.map((row) => {
                          const rowIsCeo =
                            row.role?.toLowerCase().includes("ceo") ||
                            row.role?.toLowerCase().includes("founder") ||
                            row.admin_pin?.startsWith("hash:");
                          const rowIsAdmin =
                            rowIsCeo ||
                            row.role?.toLowerCase().includes("admin");
                          const waDigits = (row.phone || "")
                            .replace(/\D/g, "")
                            .replace(/^0/, "62");

                          return (
                            <div
                              key={row.email}
                              className={`flex flex-col justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center ${
                                row.is_suspended ? "bg-adat-soft/30" : ""
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="truncate text-sm font-bold text-ink">
                                    {row.name}
                                  </p>
                                  <span
                                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                      rowIsCeo
                                        ? "bg-amber-100 text-amber-950"
                                        : rowIsAdmin
                                          ? "bg-teal-soft text-ocean-deep"
                                          : "bg-mist text-muted"
                                    }`}
                                  >
                                    {rowIsCeo
                                      ? "Founder / CEO"
                                      : rowIsAdmin
                                        ? "Admin Panglima Laot"
                                        : "Nelayan / Member"}
                                  </span>
                                  {row.is_suspended && (
                                    <span className="rounded-full bg-adat px-2 py-0.5 text-[10px] font-extrabold text-white">
                                      DITANGGUHKAN
                                    </span>
                                  )}
                                </div>
                                <p className="truncate text-xs text-muted">
                                  {row.email} · {row.regency || "Aceh"}
                                  {rowIsAdmin && (
                                    <>
                                      {" "}
                                      · PIN:{" "}
                                      <strong className="text-ink">
                                        {rowIsCeo
                                          ? "•••••••• (Terenkripsi)"
                                          : row.admin_pin || "1144"}
                                      </strong>
                                    </>
                                  )}
                                </p>
                              </div>

                              {!rowIsCeo && (
                                <div className="flex shrink-0 flex-wrap gap-2">
                                  {waDigits && (
                                    <a
                                      href={`https://wa.me/${waDigits}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[11px] font-bold text-go hover:bg-mist"
                                    >
                                      <MessageCircle className="h-3 w-3" /> WA
                                    </a>
                                  )}
                                  {rowIsAdmin ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          const ok = await ceoResetUserPin(
                                            row.email,
                                          );
                                          if (ok) loadCeoDashboardData();
                                        }}
                                        className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-[11px] font-bold text-ink hover:bg-mist"
                                      >
                                        Reset PIN
                                      </button>
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          const ok = await ceoSetUserRole(
                                            row.email,
                                            "member",
                                          );
                                          if (ok) loadCeoDashboardData();
                                        }}
                                        className="inline-flex items-center gap-1 rounded-lg bg-adat-soft px-2.5 py-1.5 text-[11px] font-bold text-adat hover:bg-adat hover:text-white"
                                      >
                                        <UserMinus className="h-3 w-3" /> Cabut
                                        Admin
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        const ok = await ceoSetUserRole(
                                          row.email,
                                          "Admin Panglima Laot",
                                        );
                                        if (ok) loadCeoDashboardData();
                                      }}
                                      className="inline-flex items-center gap-1 rounded-lg bg-ocean-deep px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-ocean"
                                    >
                                      <UserCheck className="h-3 w-3" /> Jadikan
                                      Admin
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const ok = await ceoToggleUserSuspend(
                                        row.email,
                                        !row.is_suspended,
                                      );
                                      if (ok) loadCeoDashboardData();
                                    }}
                                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                                      row.is_suspended
                                        ? "bg-go text-white"
                                        : "border border-line bg-white text-muted hover:text-adat"
                                    }`}
                                  >
                                    <Ban className="h-3 w-3" />
                                    {row.is_suspended ? "Aktifkan" : "Suspend"}
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>

                {/* Ubah PIN Terenkripsi Founder */}
                <div className="rounded-2xl border border-line bg-white p-6">
                  <div className="flex items-center gap-2">
                    <KeyRound className="h-4 w-4 text-amber-600" />
                    <h2 className="text-base font-extrabold text-ink">
                      Ubah PIN Terenkripsi Founder ({s.user?.email})
                    </h2>
                  </div>
                  <p className="mt-0.5 text-xs text-muted">
                    PIN Founder otomatis dienkripsi (hash) di database Supabase
                    sehingga tidak dapat dibaca secara plain oleh siapa pun.
                  </p>
                  <form
                    onSubmit={handleChangePin}
                    className="mt-3 flex flex-col gap-3 sm:flex-row"
                  >
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={newPin}
                      onChange={(e) =>
                        setNewPin(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="Masukkan PIN Founder baru (4–6 digit angka)"
                      className="flex-1 rounded-xl border border-line px-4 py-2.5 text-sm font-bold tracking-widest focus:border-amber-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={savingPin || newPin.length < 4}
                      className="rounded-xl bg-ocean-deep px-5 py-2.5 text-xs font-bold text-white hover:bg-ocean disabled:opacity-50"
                    >
                      {savingPin ? "Menyimpan..." : "Simpan PIN Terenkripsi"}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Shell>
  );
}
