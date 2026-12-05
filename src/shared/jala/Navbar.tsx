import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  BellRing,
  ChevronDown,
  Compass,
  Crown,
  LogOut,
  MapPin,
  MoonStar,
  Search,
  ShieldCheck,
} from "lucide-react";
import {
  enableMarineAlerts,
  getUserRoleBadge,
  isCeo,
  isAdmin,
  openAuth,
  set,
  signOut,
  useJala,
} from "./store";
import type { View } from "./store";
import { ZONES } from "./aceh";
import { Logo } from "./Logo";

type Props = {
  view: View;
  onNavigate?: (view: View) => void;
  onOpenToolkit?: () => void;
  onOpenTide?: () => void;
};

export function Navbar({ view, onNavigate, onOpenToolkit, onOpenTide }: Props) {
  const s = useJala();
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const q = s.search.trim().toLowerCase();
  const suggestions = q
    ? ZONES.filter(
        (z) =>
          z.name.toLowerCase().includes(q) ||
          z.area.toLowerCase().includes(q) ||
          z.lhok.toLowerCase().includes(q),
      )
    : ZONES;

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-ocean text-white shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-3 px-4 py-3 sm:gap-x-4 sm:px-6">
        <button
          onClick={() => onNavigate?.("buyer")}
          className="shrink-0"
          aria-label="Beranda JalaLaot"
        >
          <Logo />
        </button>

        <div
          ref={searchRef}
          className="relative order-last w-full min-w-0 md:order-none md:flex-1"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (suggestions[0]) {
                set({
                  selectedZoneId: suggestions[0].id,
                  search: suggestions[0].name,
                });
              }
              setShowSuggestions(false);
              if (view !== "buyer") onNavigate?.("buyer");
            }}
            className="flex w-full items-center overflow-hidden rounded-lg bg-white"
          >
            <Search className="ml-3 h-4 w-4 shrink-0 text-muted" />
            <input
              value={s.search}
              onFocus={() => setShowSuggestions(true)}
              onChange={(e) => {
                set({ search: e.target.value });
                setShowSuggestions(true);
              }}
              placeholder="Cari perairan Aceh (Lampulo, Ulee Lheue, Meulaboh, Sabang…)"
              className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-ink placeholder:text-muted/80 focus:outline-none"
            />
            <button className="m-1 shrink-0 rounded-md bg-coral px-4 py-1.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-coral-dark">
              Cek Zona
            </button>
          </form>

          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-12 z-40 overflow-hidden rounded-xl border border-line bg-white text-ink shadow-xl">
              <p className="border-b border-line bg-mist px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
                Pilih Wilayah Lhok / Pelabuhan
              </p>
              <ul className="max-h-60 divide-y divide-line overflow-y-auto">
                {suggestions.map((z) => (
                  <li key={z.id}>
                    <button
                      type="button"
                      onClick={() => {
                        set({ selectedZoneId: z.id, search: z.name });
                        setShowSuggestions(false);
                        if (view !== "buyer") onNavigate?.("buyer");
                      }}
                      className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-sm transition-colors hover:bg-teal-soft"
                    >
                      <div>
                        <p className="font-semibold text-ink">{z.name}</p>
                        <p className="text-xs text-muted">
                          {z.area} · {z.lhok}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-ocean">
                        {z.wave} · {z.wind}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => enableMarineAlerts()}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors duration-150 sm:text-sm ${
              s.alertsEnabled
                ? "bg-[#1A7F46] text-white"
                : "border border-white/30 bg-white/10 text-white hover:bg-white/20"
            }`}
            title="Aktifkan notifikasi peringatan cuaca buruk ke ponsel"
          >
            {s.alertsEnabled ? (
              <BellRing className="h-4 w-4" />
            ) : (
              <Bell className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">
              {s.alertsEnabled ? "Peringatan Aktif" : "Aktifkan Peringatan"}
            </span>
          </button>

          <button
            onClick={() => set({ mapOpen: true })}
            className="flex items-center gap-2 whitespace-nowrap rounded-lg p-2 text-sm font-semibold transition-colors duration-150 hover:bg-white/10 lg:px-2.5"
            title={
              s.adatDay
                ? "Hari Pantang Melaut — lihat peta zona"
                : "Hari Melaut Aktif — lihat peta zona"
            }
          >
            <span className="relative">
              <span
                className={`absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full ring-2 ring-ocean ${s.adatDay ? "bg-coral" : "bg-[#4ADE80]"}`}
                aria-hidden
              />
            </span>
            <span className="hidden lg:inline">Peta Zona Laut</span>
          </button>

          <span
            className="mx-1 hidden h-6 w-px bg-white/20 sm:block"
            aria-hidden
          />

          {s.user ? (
            <ProfileMenu
              view={view}
              onNavigate={onNavigate}
              onOpenToolkit={onOpenToolkit}
              onOpenTide={onOpenTide}
            />
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={() => openAuth("login")}
                className="whitespace-nowrap rounded-lg border border-white/40 px-2.5 py-2 text-sm font-semibold transition-colors duration-150 hover:bg-white/10 sm:px-3"
              >
                Masuk
              </button>
              <button
                onClick={() => openAuth("register")}
                className="whitespace-nowrap rounded-lg bg-white px-2.5 py-2 text-sm font-semibold text-ocean transition-colors duration-150 hover:bg-white/90 sm:px-3"
              >
                Daftar
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function ProfileMenu({ view, onNavigate, onOpenToolkit, onOpenTide }: Props) {
  const s = useJala();
  const user = s.user!;
  const role = getUserRoleBadge(user);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const go = (v: View) => {
    setOpen(false);
    onNavigate?.(v);
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((m) => !m)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 transition-colors duration-150 hover:bg-white/10"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-ocean">
          {initials(user.name)}
        </span>
        <span className="hidden max-w-[9rem] truncate text-sm font-semibold sm:block">
          {user.name}
        </span>
        {role.kind !== "member" && (
          <span
            className={`hidden rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide md:inline-flex items-center gap-1 ${
              role.kind === "ceo"
                ? "bg-amber-300 text-amber-950"
                : "bg-teal-soft text-ocean-deep"
            }`}
          >
            {role.kind === "ceo" ? "CEO" : "Admin"}
          </span>
        )}
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            className="absolute right-0 top-12 w-72 origin-top-right rounded-xl border border-line bg-white p-2 text-ink shadow-xl"
          >
            <div className="flex items-center gap-3 px-3 py-2.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ocean text-sm font-bold text-white">
                {initials(user.name)}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  <span
                    className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      role.kind === "ceo"
                        ? "bg-amber-100 text-amber-900"
                        : role.kind === "admin"
                          ? "bg-teal-soft text-ocean-deep"
                          : "bg-mist text-muted"
                    }`}
                  >
                    {role.kind === "ceo" && <Crown className="h-2.5 w-2.5" />}
                    {role.kind === "admin" && (
                      <ShieldCheck className="h-2.5 w-2.5" />
                    )}
                    {role.kind === "ceo"
                      ? "CEO"
                      : role.kind === "admin"
                        ? "Admin"
                        : "Nelayan"}
                  </span>
                </div>
                <p className="truncate text-xs text-muted">{user.email}</p>
              </div>
            </div>
            <div className="my-1 h-px bg-line" />
            <MenuItem
              icon={<MoonStar className="h-4 w-4 text-ocean" />}
              label="Pasang Surut & Fase Bulan"
              onClick={() => {
                setOpen(false);
                onOpenTide?.();
              }}
            />
            <MenuItem
              icon={<Compass className="h-4 w-4 text-teal" />}
              label="Cek Boat, BBM & SOS GPS"
              onClick={() => {
                setOpen(false);
                onOpenToolkit?.();
              }}
            />
            <MenuItem
              active={view === "profile"}
              icon={<MapPin className="h-4 w-4" />}
              label="Profil Nelayan & Lhok"
              onClick={() => go("profile")}
            />
            {isCeo(user) && (
              <MenuItem
                active={view === "ceo"}
                icon={<Crown className="h-4 w-4 text-amber-600" />}
                label="Ruang Founder / CEO"
                onClick={() => go("ceo")}
              />
            )}

            {isAdmin(user) && (
              <MenuItem
                active={view === "admin"}
                icon={<ShieldCheck className="h-4 w-4" />}
                label="Panel Panglima Laot (Admin)"
                onClick={() => go("admin")}
              />
            )}
            <div className="my-1 h-px bg-line" />
            <MenuItem
              icon={<LogOut className="h-4 w-4" />}
              label="Keluar"
              onClick={() => {
                setOpen(false);
                signOut();
                onNavigate?.("buyer");
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
  active,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      role="menuitem"
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors duration-150 hover:bg-mist ${
        active ? "bg-mist font-semibold" : ""
      }`}
    >
      <span className={active ? "text-teal" : "text-muted"}>{icon}</span>
      {label}
    </button>
  );
}

export function initials(name: string) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "?"
  );
}
