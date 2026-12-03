import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Crown,
  KeyRound,
  Lock,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  UserMinus,
  Users,
} from "lucide-react";
import { Shell } from "../shared/jala/Shell";
import {
  ceoClearBroadcast,
  ceoNormalizeAllZones,
  ceoResetUserPin,
  ceoSetUserRole,
  fetchAllUsersForCeo,
  isCeo,
  toast,
  updateMyAdminPin,
  useControls,
  useJala,
  verifyAdminPin,
} from "../shared/jala/store";
import type { AdminUserRow, View } from "../shared/jala/store";

type Props = {
  adatDay?: boolean;
  signedIn?: boolean;
  onNavigate?: (view: View) => void;
};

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

  const [newPin, setNewPin] = useState("");
  const [savingPin, setSavingPin] = useState(false);

  const [usersList, setUsersList] = useState<AdminUserRow[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const loadCeoUsers = async () => {
    if (!allowed) return;
    setLoadingUsers(true);
    const list = await fetchAllUsersForCeo();
    setUsersList(list);
    setLoadingUsers(false);
  };

  useEffect(() => {
    if (unlocked && allowed) {
      loadCeoUsers();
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
        loadCeoUsers();
      } else if (res.error) {
        toast(res.error);
      }
    } finally {
      setSavingPin(false);
    }
  };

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
              manajemen otoritas, daftar admin daerah, dan kendali sistem
              JalaLaot.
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
                  Kelola struktur otoritas Panglima Laot, pantau keamanan PIN,
                  dan atur kebijakan sistem secara global.
                </p>
              </div>
              <button
                onClick={() => setUnlocked(false)}
                className="inline-flex items-center gap-1.5 self-start rounded-xl border border-white/25 px-4 py-2 text-xs font-bold text-white hover:bg-white/10 sm:self-auto"
              >
                <Lock className="h-3.5 w-3.5" /> Kunci Ruang Founder
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                  Admin Panglima Laot Aktif
                </p>
                <p className="mt-1 text-2xl font-extrabold text-ocean">
                  {totalAdmin} Otoritas
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-white p-5">
                <p className="text-xs font-semibold text-muted">
                  Nelayan / Pengguna Umum
                </p>
                <p className="mt-1 text-2xl font-extrabold text-go">
                  {totalMember} Pengguna
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-white p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-base font-extrabold text-ink">
                    1. Manajemen Otoritas Admin &amp; Daftar Pengguna
                  </h2>
                  <p className="mt-0.5 text-xs text-muted">
                    Angkat member menjadi Admin Panglima Laot, cabut akses
                    admin, atau reset PIN yang lupa.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => ceoNormalizeAllZones()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-ocean-deep px-3.5 py-2 text-xs font-bold text-white hover:bg-ocean"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Normalkan Semua Zona
                  </button>
                  <button
                    type="button"
                    onClick={() => ceoClearBroadcast()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-coral px-3.5 py-2 text-xs font-bold text-white hover:bg-coral-dark"
                  >
                    Cabut Siaran
                  </button>
                  <button
                    type="button"
                    onClick={loadCeoUsers}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-bold text-ink hover:bg-mist"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${loadingUsers ? "animate-spin" : ""}`}
                    />{" "}
                    Muat Ulang
                  </button>
                </div>
              </div>

              <div className="mt-4 overflow-hidden rounded-xl border border-line">
                <div className="flex items-center justify-between border-b border-line bg-mist/60 px-4 py-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                    <Users className="h-4 w-4 text-ocean" /> Database Akun
                    Supabase ({usersList.length})
                  </span>
                  <span className="text-[11px] text-muted">
                    PIN Founder terenkripsi otomatis
                  </span>
                </div>

                <div className="divide-y divide-line">
                  {usersList.length === 0 ? (
                    <p className="px-4 py-6 text-center text-xs text-muted">
                      {loadingUsers
                        ? "Memuat data pengguna dari Supabase..."
                        : "Belum ada data pengguna di tabel Supabase."}
                    </p>
                  ) : (
                    usersList.map((row) => {
                      const rowIsCeo =
                        row.role?.toLowerCase().includes("ceo") ||
                        row.role?.toLowerCase().includes("founder") ||
                        row.admin_pin?.startsWith("hash:");
                      const rowIsAdmin =
                        rowIsCeo || row.role?.toLowerCase().includes("admin");

                      return (
                        <div
                          key={row.email}
                          className="flex flex-col justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center"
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
                              {rowIsAdmin ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const ok = await ceoResetUserPin(
                                        row.email,
                                      );
                                      if (ok) loadCeoUsers();
                                    }}
                                    className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-[11px] font-bold text-ink hover:bg-mist"
                                  >
                                    Reset PIN (1144)
                                  </button>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const ok = await ceoSetUserRole(
                                        row.email,
                                        "member",
                                      );
                                      if (ok) loadCeoUsers();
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
                                    if (ok) loadCeoUsers();
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg bg-ocean-deep px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-ocean"
                                >
                                  <UserCheck className="h-3 w-3" /> Jadikan
                                  Admin
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-white p-6">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-amber-600" />
                <h2 className="text-base font-extrabold text-ink">
                  2. Ubah PIN Terenkripsi Founder ({s.user?.email})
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
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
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
    </Shell>
  );
}
