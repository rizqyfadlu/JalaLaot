import{Dt as e,Tt as t,Z as n,t as r}from"./client-q4hdZth2.js";import{n as i}from"./profile-alamat-CaSewmsT.js";var a=`import React, { useEffect, useState } from "react";
import {
  Anchor,
  Compass,
  Crown,
  MapPin,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { Shell, SignInPrompt } from "../shared/jala/Shell";
import { TextField } from "../shared/jala/AddressFields";
import { initials } from "../shared/jala/Navbar";
import { REGENCIES } from "../shared/jala/aceh";
import {
  getUserRoleBadge,
  updateProfile,
  useControls,
  useJala,
} from "../shared/jala/store";
import type { View } from "../shared/jala/store";

export const args = {
  adatDay: false,
  signedIn: true,
};

export const argTypes = {
  adatDay: { control: "boolean" },
  signedIn: { control: "boolean" },
};

type Props = Partial<typeof args> & { onNavigate?: (view: View) => void };

export default function ProfilAlamat(props: Props) {
  const { adatDay, signedIn, onNavigate } = { ...args, ...props };
  useControls({ adatDay, signedIn });
  const s = useJala();
  const u = s.user;

  const [form, setForm] = useState({
    name: "",
    phone: "",
    regency: "Banda Aceh",
    district: "",
    houseNo: "",
    detail: "",
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!u) return;
    const match = u.detail?.match(/^(No\\.\\s*[^,]+|Blok\\s*[^,]+),\\s*(.*)$/i);
    setForm({
      name: u.name,
      phone: u.phone,
      regency: u.regency || "Banda Aceh",
      district: u.district,
      houseNo: match ? match[1] : "",
      detail: match ? match[2] : (u.detail ?? ""),
    });
  }, [u]);

  const combinedDetail = [form.houseNo.trim(), form.detail.trim()]
    .filter(Boolean)
    .join(", ");

  const dirty =
    !!u &&
    (form.name !== u.name ||
      form.phone !== u.phone ||
      form.regency !== u.regency ||
      form.district !== u.district ||
      combinedDetail !== u.detail);

  const role = getUserRoleBadge(u);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Nama lengkap wajib diisi.");
    if (form.phone.replace(/\\D/g, "").length < 9)
      return setError("Nomor HP / WhatsApp belum lengkap.");
    if (!form.district.trim() || combinedDetail.length < 5)
      return setError(
        "Lengkapi kecamatan, nomor rumah, dan alamat jalan/gampong.",
      );
    setError(null);
    updateProfile({
      name: form.name.trim(),
      phone: form.phone.trim(),
      regency: form.regency,
      district: form.district.trim(),
      detail: combinedDetail,
    });
  };

  return (
    <Shell view="profile" onNavigate={onNavigate} className="bg-mist">
      {!u ? (
        <SignInPrompt
          icon={<UserRound className="h-7 w-7" />}
          title="Profil & Domisili Pelabuhan"
          body="Masuk untuk mengatur identitas akun dan wilayah pesisir / pelabuhan domisili Anda."
        />
      ) : (
        <main className="mx-auto grid max-w-5xl gap-6 px-4 pb-16 pt-8 sm:px-6 lg:grid-cols-[1fr_20rem]">
          <form
            onSubmit={save}
            className="min-w-0 rounded-xl bg-white p-5 sm:p-7"
            noValidate
          >
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ocean text-lg font-bold text-white">
                {initials(form.name || u.name)}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-2xl font-extrabold tracking-tight text-ocean">
                    Profil &amp; Domisili Saya
                  </h1>
                  <span
                    className={\`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold \${
                      role.kind === "ceo"
                        ? "bg-amber-100 text-amber-900"
                        : role.kind === "admin"
                          ? "bg-teal-soft text-ocean-deep"
                          : "bg-mist text-muted"
                    }\`}
                  >
                    {role.kind === "ceo" && <Crown className="h-3 w-3" />}
                    {role.kind === "admin" && (
                      <ShieldCheck className="h-3 w-3" />
                    )}
                    {role.label}
                  </span>
                </div>
                <p className="truncate text-sm text-muted">{u.email}</p>
              </div>
            </div>

            <h2 className="mt-8 text-sm font-bold text-ink">Data diri</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <TextField
                label="Nama lengkap"
                value={form.name}
                onChange={(v) => setForm((f) => ({ ...f, name: v }))}
                autoComplete="name"
              />
              <TextField
                label="Nomor HP / WhatsApp"
                type="tel"
                value={form.phone}
                onChange={(v) => setForm((f) => ({ ...f, phone: v }))}
                autoComplete="tel"
              />
            </div>

            <h2 className="mt-8 text-sm font-bold text-ink">
              Alamat &amp; Wilayah Pesisir Domisili
            </h2>
            <p className="text-xs text-muted">
              Digunakan untuk menyesuaikan informasi cuaca maritim dan
              peringatan dini Lhok terdekat.
            </p>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-ink">
                  Kabupaten/Kota
                </span>
                <select
                  value={form.regency}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, regency: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ocean focus:outline-none"
                >
                  {REGENCIES.map((r) => (
                    <option key={r.name} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </label>

              <TextField
                label="Kecamatan"
                value={form.district}
                onChange={(v) => setForm((f) => ({ ...f, district: v }))}
                placeholder="Contoh: Syiah Kuala"
              />
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-[10rem_1fr]">
              <TextField
                label="Nomor Rumah"
                value={form.houseNo}
                onChange={(v) => setForm((f) => ({ ...f, houseNo: v }))}
                placeholder="No. 12 / Blok B"
              />
              <TextField
                label="Jalan / Gampong / Patokan"
                value={form.detail}
                onChange={(v) => setForm((f) => ({ ...f, detail: v }))}
                placeholder="Nama jalan, gampong, atau dekat dermaga TPI"
              />
            </div>

            {error && (
              <p role="alert" className="mt-4 text-sm font-medium text-adat">
                {error}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
              {dirty && (
                <span className="text-xs text-muted">
                  Ada perubahan yang belum disimpan
                </span>
              )}
              <button
                disabled={!dirty}
                className="rounded-lg bg-ocean-deep px-6 py-2.5 text-sm font-bold text-white transition-colors duration-150 hover:bg-ocean disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>

          <aside className="space-y-4">
            <div className="rounded-xl bg-white p-5">
              <p className="flex items-center gap-2 text-sm font-bold text-ink">
                <Compass className="h-4 w-4 text-ocean" /> Status Akses Akun
              </p>
              <p className="mt-2 text-lg font-extrabold text-ocean-deep">
                {role.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {role.kind === "ceo"
                  ? "Akses penuh Pendiri/CEO untuk pengelolaan sistem, panel otoritas Panglima Laot, dan siaran darurat."
                  : role.kind === "admin"
                    ? "Akses Otoritas Panglima Laot untuk penetapan Hari Pantang Melaut dan status zona perairan."
                    : "Akses pantauan cuaca maritim real-time, peringatan gelombang tinggi, dan maklumat Hukom Adat Laot."}
              </p>
              {(role.kind === "ceo" || role.kind === "admin") && (
                <button
                  type="button"
                  onClick={() => onNavigate?.("admin")}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-ocean-deep px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-ocean"
                >
                  <Anchor className="h-3.5 w-3.5" /> Buka Panel Otoritas Adat
                </button>
              )}
            </div>

            <div className="rounded-xl bg-white p-5">
              <p className="flex items-center gap-2 text-sm font-bold text-ink">
                <MapPin className="h-4 w-4 text-coral" /> Domisili Terdaftar
              </p>
              <div className="mt-3 rounded-lg border border-dashed border-line p-3 text-sm">
                <p className="font-semibold text-ink">
                  {form.name || "—"} · {form.phone || "—"}
                </p>
                <p className="mt-1 text-muted">
                  {combinedDetail || "Alamat lengkap belum diisi"}
                </p>
                <p className="text-muted">
                  Kec. {form.district || "—"}, {form.regency}, Aceh
                </p>
              </div>
            </div>
          </aside>
        </main>
      )}
    </Shell>
  );
}
`,o=e(t(),1),s=e(r(),1),c=n(),l=Object.assign({"./index.tsx":i}),u=Object.assign({"./index.tsx":a}),d=typeof window<`u`&&window.parent!==window;if(d){let e=Object.entries(u).map(([e,t])=>({path:e.slice(2),code:t}));JSON.stringify(e)!==void 0&&window.parent.postMessage({type:`mp:frames-bundle`,files:e},`*`)}function f(){m();let e=l[`./index.tsx`]?.default,t=p(h(window.location.pathname,`/frames/`));return e?(0,c.jsx)(e,{...t}):(0,c.jsx)(g,{})}function p(e){let[t,n]=(0,o.useState)({});return(0,o.useEffect)(()=>{let t=t=>{let r=t.data;r&&r.type===`mp:frame-props`&&(e===null||r.frameId===e)&&n(r.props&&typeof r.props==`object`?r.props:{})};return window.addEventListener(`message`,t),d&&window.parent.postMessage({type:`mp:frame-props-request`,frameId:e},`*`),()=>window.removeEventListener(`message`,t)},[e]),t}function m(){(0,o.useEffect)(()=>{if(!d)return;let e=``,t=()=>{let t=document.elementFromPoint(2,2),n=``;for(;t;){let e=getComputedStyle(t).backgroundColor;if(e&&e!==`transparent`&&!/rgba\(.*,\s*0\)$/.test(e)){n=e;break}t=t.parentElement}n||=`#ffffff`,n!==e&&(e=n,window.parent.postMessage({type:`mp:frames-background`,color:n},`*`))};t();let n=window.setInterval(t,1e3);return()=>window.clearInterval(n)},[])}function h(e,t){let n=e.lastIndexOf(t);if(n===-1)return null;let r=e.slice(n+t.length).split(`/`)[0];if(!r)return null;try{return decodeURIComponent(r)}catch{return r}}function g(){return(0,c.jsx)(`div`,{"data-mp-placeholder":!0,className:`min-h-full w-full bg-slate-50`})}var _=document.getElementById(`root`);_&&s.createRoot(_).render((0,c.jsx)(f,{}));