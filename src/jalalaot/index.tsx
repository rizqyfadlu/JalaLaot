import React, { useEffect, useState } from "react";

import Marketplace from "../marketplace";
import PesananSaya from "../pesanan-saya";
import ProfilAlamat from "../profile-alamat";
import SellerCenter from "../pusat-penjual";
import PanelAdminAdat from "../panel-admin";
import PanelCeoFounder from "../panel-ceo";
import { isAdmin, isCeo, useJala } from "../shared/jala/store";
import type { View } from "../shared/jala/store";

export const viewport = "web";

export const args = {
  adatDay: false,
  signedIn: false,
};

export const argTypes = {
  adatDay: { control: "boolean" },
  signedIn: { control: "boolean" },
};

export const folders = [
  { id: "utama", name: "Utama", frames: ["buyer", "profile"] },
  { id: "otoritas", name: "Otoritas", frames: ["admin", "ceo"] },
];

type Props = Partial<typeof args> & { start?: View };

export default function JalaLaot(props: Props) {
  const { adatDay, signedIn, start } = { ...args, ...props };
  const s = useJala();
  const [step, setStep] = useState<View>(() => start ?? "buyer");
  const onNavigate = (view: View) => setStep(view);

  useEffect(() => {
    if (typeof window !== "undefined") window.scrollTo({ top: 0 });
  }, [step]);

  // Penjaga otomatis: begitu sesi logout (s.user === null) atau hak akses dicabut, langsung keluar dari panel terbatas
  useEffect(() => {
    if (step === "ceo" && !isCeo(s.user)) {
      setStep("buyer");
    } else if (step === "admin" && !isAdmin(s.user)) {
      setStep("buyer");
    } else if (step === "profile" && !s.user) {
      setStep("buyer");
    }
  }, [step, s.user]);

  const shared = { adatDay, signedIn, onNavigate };
  if (step === "orders") return <PesananSaya {...shared} />;
  if (step === "profile") return <ProfilAlamat {...shared} />;
  if (step === "seller") return <SellerCenter {...shared} />;
  if (step === "admin")
    return <PanelAdminAdat adatDay={adatDay} onNavigate={onNavigate} />;
  if (step === "ceo")
    return <PanelCeoFounder adatDay={adatDay} onNavigate={onNavigate} />;
  return <Marketplace {...shared} />;
}
