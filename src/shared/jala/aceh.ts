/** Kabupaten/Kota se-Aceh */
export type Regency = {
  name: string;
  km: number;
  island?: boolean;
  districts: string[];
};

export const REGENCIES: Regency[] = [
  {
    name: "Banda Aceh",
    km: 0,
    districts: [
      "Baiturrahman",
      "Kuta Alam",
      "Meuraxa",
      "Syiah Kuala",
      "Lueng Bata",
      "Kuta Raja",
      "Banda Raya",
      "Jaya Baru",
      "Ulee Kareng",
    ],
  },
  {
    name: "Aceh Besar",
    km: 20,
    districts: [
      "Darussalam",
      "Ingin Jaya",
      "Peukan Bada",
      "Lhoknga",
      "Krueng Barona Jaya",
      "Baitussalam",
      "Mesjid Raya",
      "Darul Imarah",
    ],
  },
  {
    name: "Sabang",
    km: 35,
    island: true,
    districts: ["Sukakarya", "Sukajaya"],
  },
  {
    name: "Pidie",
    km: 110,
    districts: [
      "Kota Sigli",
      "Pidie",
      "Indra Jaya",
      "Kembang Tanjong",
      "Simpang Tiga",
    ],
  },
  {
    name: "Pidie Jaya",
    km: 150,
    districts: ["Meureudu", "Ulim", "Trienggadeng", "Bandar Baru"],
  },
  {
    name: "Bireuen",
    km: 215,
    districts: ["Kota Juang", "Jeumpa", "Peusangan", "Samalanga", "Jangka"],
  },
  {
    name: "Lhokseumawe",
    km: 275,
    districts: ["Banda Sakti", "Muara Dua", "Muara Satu", "Blang Mangat"],
  },
  {
    name: "Aceh Utara",
    km: 290,
    districts: [
      "Lhoksukon",
      "Dewantara",
      "Syamtalira Bayu",
      "Tanah Jambo Aye",
      "Seunuddon",
    ],
  },
  {
    name: "Aceh Timur",
    km: 360,
    districts: ["Idi Rayeuk", "Peureulak", "Julok", "Darul Aman"],
  },
  {
    name: "Langsa",
    km: 430,
    districts: ["Langsa Kota", "Langsa Barat", "Langsa Timur", "Langsa Baro"],
  },
  {
    name: "Aceh Tamiang",
    km: 460,
    districts: ["Karang Baru", "Kejuruan Muda", "Manyak Payed", "Seruway"],
  },
  {
    name: "Aceh Jaya",
    km: 150,
    districts: ["Calang", "Krueng Sabee", "Setia Bakti", "Jaya"],
  },
  {
    name: "Meulaboh / Aceh Barat",
    km: 245,
    districts: ["Johan Pahlawan", "Meureubo", "Samatiga", "Kaway XVI"],
  },
  {
    name: "Nagan Raya",
    km: 285,
    districts: ["Suka Makmue", "Kuala", "Darul Makmur", "Seunagan"],
  },
  {
    name: "Aceh Selatan",
    km: 420,
    districts: ["Tapaktuan", "Samadua", "Labuhan Haji", "Kluet Utara"],
  },
  {
    name: "Simeulue",
    km: 520,
    island: true,
    districts: ["Simeulue Timur", "Teupah Selatan", "Simeulue Barat", "Alafan"],
  },
  {
    name: "Singkil",
    km: 640,
    districts: ["Singkil", "Gunung Meriah", "Singkil Utara", "Kuala Baru"],
  },
  {
    name: "Subulussalam",
    km: 590,
    districts: ["Simpang Kiri", "Penanggalan", "Rundeng", "Sultan Daulat"],
  },
  {
    name: "Aceh Tengah",
    km: 320,
    districts: ["Lut Tawar", "Bebesen", "Kebayakan", "Pegasing"],
  },
  {
    name: "Bener Meriah",
    km: 290,
    districts: ["Bukit", "Wih Pesam", "Bandar", "Permata"],
  },
  {
    name: "Gayo Lues",
    km: 420,
    districts: ["Blangkejeren", "Kutapanjang", "Rikit Gaib", "Terangun"],
  },
  {
    name: "Aceh Tenggara",
    km: 520,
    districts: ["Babussalam", "Lawe Alas", "Bambel", "Badar"],
  },
];

export function regencyOf(name: string): Regency {
  return REGENCIES.find((r) => r.name === name) ?? REGENCIES[0];
}

export type ColdChain = { fee: number; method: string; eta: string };

export function coldChainFor(regencyName: string): ColdChain {
  const r = regencyOf(regencyName);
  const base = Math.max(15000, Math.round((12000 + r.km * 230) / 1000) * 1000);
  if (r.island) {
    return {
      fee: base + 20000,
      method: "Kapal Ferry + Kotak Styrofoam Es Serpih",
      eta: r.km < 100 ? "Tiba hari ini, 4–6 jam" : "Tiba 1–2 hari",
    };
  }
  if (r.km <= 25)
    return {
      fee: base,
      method: "Motor Boks Pendingin 0–4°C",
      eta: "Tiba ≤ 2 jam",
    };
  if (r.km <= 160)
    return {
      fee: base,
      method: "Mobil Berpendingin (Reefer) 0–4°C",
      eta: "Tiba hari ini, 3–5 jam",
    };
  if (r.km <= 330)
    return { fee: base, method: "Truk Reefer 0–4°C", eta: "Tiba 6–10 jam" };
  return {
    fee: base,
    method: "Truk Reefer + Es Kering −18°C",
    eta: "Tiba 1–2 hari",
  };
}

export function pickupAllowed(regencyName: string) {
  return regencyOf(regencyName).km <= 25;
}

export type ZoneStatus = "aman" | "waspada" | "bahaya";
export type WppCode = "WPP-571" | "WPP-572" | "WPP-PD";
export type FishingZoneBand =
  | "0–2 mil (Pesisir & Muara)"
  | "2–12 mil (Perairan Pantai)"
  | ">12 mil (Laut Lepas / ZEE)"
  | "Perairan Darat (Danau)";

export type HourlyForecast = {
  isoTime: string;
  time: string;
  isNow?: boolean;
  isNextDay?: boolean;
  dayTag?: string;
  tempC: number;
  waveM: number;
  windKn: number;
  weatherCode: number;
  weather: string;
  status: ZoneStatus;
};

export type DailyForecast = {
  dateIso: string;
  dayName: string;
  dateShort: string;
  weatherCode: number;
  weather: string;
  minTemp: number;
  maxTemp: number;
  minWave: number;
  maxWave: number;
  maxWindKn: number;
  status: ZoneStatus;
};

export type TomorrowForecast = {
  dateLabel: string;
  waveRange: string;
  windRange: string;
  weather: string;
  status: ZoneStatus;
  advice: string;
  hourly: HourlyForecast[];
};

export type MarineTelemetry = {
  airTemp: number;
  feelsLike: number;
  humidity: number;
  uvIndex: number;
  uvLabel: string;
  pressureHpa: number;
  windDeg: number;
  sunrise: string;
  sunset: string;
};

export type Zone = {
  id: string;
  name: string;
  shortLabel: string;
  area: string;
  lhok: string;
  wpp: WppCode;
  wppLabel: string;
  zoneBand: FishingZoneBand;
  fleetAdvice: string;
  fishingGrounds: string;
  emergencyPhone: string;
  fish: string[];
  wave: string;
  waveHeightNum: number;
  weather: string;
  weatherCode: number;
  wind: string;
  windKnotNum: number;
  windDirection: string;
  seaTemp: string;
  currentSpeed: string;
  vesselAdvice: string;
  status: ZoneStatus;
  note: string;
  telemetry: MarineTelemetry;
  hourly: HourlyForecast[];
  daily5: DailyForecast[];
  tomorrow: TomorrowForecast;
  x: number;
  y: number;
};

function buildFallbackHourly(baseWave = 0.7, baseWind = 9): HourlyForecast[] {
  const now = new Date();
  const list: HourlyForecast[] = [];
  for (let i = 0; i < 24; i++) {
    const d = new Date(now.getTime() + i * 3600 * 1000);
    const hh = String(d.getHours()).padStart(2, "0");
    const isNextDay = d.getDate() !== now.getDate();
    list.push({
      isoTime: d.toISOString(),
      time: i === 0 ? "Sekarang" : `${hh}:00`,
      isNow: i === 0,
      isNextDay,
      dayTag:
        isNextDay && d.getHours() === 0
          ? `${d.getDate()}/${d.getMonth() + 1}`
          : undefined,
      tempC: Math.round(28 + Math.sin((d.getHours() - 6) / 4) * 3),
      waveM: +(baseWave + (i % 4) * 0.05).toFixed(1),
      windKn: baseWind + (i % 3),
      weatherCode: 2,
      weather: "Cerah berawan",
      status: "aman",
    });
  }
  return list;
}

function buildFallbackDaily(): DailyForecast[] {
  const days = ["Hari ini", "Besok", "Sab", "Min", "Sen"];
  const now = new Date();
  return days.map((label, idx) => {
    const d = new Date(now.getTime() + idx * 86400 * 1000);
    return {
      dateIso: d.toISOString().slice(0, 10),
      dayName:
        idx === 0
          ? "Hari ini"
          : idx === 1
            ? "Besok"
            : d.toLocaleDateString("id-ID", { weekday: "short" }),
      dateShort: `${d.getDate()}/${d.getMonth() + 1}`,
      weatherCode: 2,
      weather: "Cerah berawan",
      minTemp: 24,
      maxTemp: 31,
      minWave: 0.5,
      maxWave: 1.0,
      maxWindKn: 12,
      status: "aman",
    };
  });
}

const DEFAULT_TELEMETRY: MarineTelemetry = {
  airTemp: 30,
  feelsLike: 34,
  humidity: 74,
  uvIndex: 3,
  uvLabel: "Sedang",
  pressureHpa: 1011,
  windDeg: 315,
  sunrise: "06:34",
  sunset: "18:24",
};

const DEFAULT_TOMORROW: TomorrowForecast = {
  dateLabel: "Besok Pagi – Malam",
  waveRange: "0,5 – 1,0 m",
  windRange: "8–12 knot",
  weather: "Cerah berawan",
  status: "aman",
  advice:
    "Cuaca besok terpantau bersahabat. Nelayan dapat menyiapkan perbekalan & es untuk turun melaut pagi hari.",
  hourly: buildFallbackHourly(0.7, 9),
};

export const ZONES: Zone[] = [
  {
    id: "lampulo",
    name: "Perairan Lampulo",
    shortLabel: "Lampulo",
    area: "Banda Aceh",
    lhok: "Panglima Laot Lhok Lampulo",
    wpp: "WPP-571",
    wppLabel: "WPP-NRI 571 (Selat Malaka & Laut Andaman)",
    zoneBand: "2–12 mil (Perairan Pantai)",
    fleetAdvice:
      "Kapal motor sedang (one-day fishing), pancing ulur & jaring insang.",
    fishingGrounds:
      "Muara Krueng Aceh, Perairan Lampulo & alur utara Banda Aceh.",
    emergencyPhone: "0811-6800-1101",
    fish: ["Tongkol", "Tuna Sirip Kuning", "Cakalang"],
    wave: "0,5 – 1,0 m",
    waveHeightNum: 0.8,
    weather: "Cerah berawan",
    weatherCode: 2,
    wind: "8–12 knot",
    windKnotNum: 10,
    windDirection: "Barat Laut",
    seaTemp: "29,2°C",
    currentSpeed: "0,6 knot",
    vesselAdvice:
      "Aman untuk perahu pesisir hingga kapal motor sedang; kembali sebelum magrib sesuai kesepakatan lhok.",
    status: "aman",
    note: "Permukaan laut landai. Kapal wajib kembali sebelum magrib sesuai kesepakatan lhok.",
    telemetry: { ...DEFAULT_TELEMETRY },
    hourly: buildFallbackHourly(0.7, 9),
    daily5: buildFallbackDaily(),
    tomorrow: { ...DEFAULT_TOMORROW },
    x: 88,
    y: 66,
  },
  {
    id: "pulo-aceh",
    name: "Perairan Pulo Aceh",
    shortLabel: "Pulo Aceh",
    area: "Aceh Besar (Pulo Nasi & Breueh)",
    lhok: "Panglima Laot Lhok Pulo Aceh",
    wpp: "WPP-572",
    wppLabel: "WPP-NRI 572 (Samudra Hindia Barat Sumatra)",
    zoneBand: ">12 mil (Laut Lepas / ZEE)",
    fleetAdvice:
      "Kapal pelagis besar & perahu bermotor berpengalaman arus selat.",
    fishingGrounds:
      "Sekitar Pulo Nasi, Pulo Breueh & pertemuan arus selat–samudra.",
    emergencyPhone: "0811-6800-1102",
    fish: ["Layang", "Tongkol", "Tuna", "Cakalang"],
    wave: "0,7 – 1,2 m",
    waveHeightNum: 0.95,
    weather: "Cerah berawan",
    weatherCode: 2,
    wind: "9–13 knot",
    windKnotNum: 11,
    windDirection: "Barat Daya",
    seaTemp: "29,0°C",
    currentSpeed: "0,9 knot",
    vesselAdvice:
      "Titik temu arus Samudra Hindia dan Selat Malaka; favorit pelagis layang, tongkol, tuna & cakalang.",
    status: "aman",
    note: "Waspada pusaran arus di selat antarpulau saat pergantian pasang.",
    telemetry: { ...DEFAULT_TELEMETRY, windDeg: 225 },
    hourly: buildFallbackHourly(0.9, 11),
    daily5: buildFallbackDaily(),
    tomorrow: { ...DEFAULT_TOMORROW },
    x: 42,
    y: 64,
  },
  {
    id: "lhoknga",
    name: "Perairan Lhoknga",
    shortLabel: "Lhoknga",
    area: "Aceh Besar",
    lhok: "Panglima Laot Lhok Lhoknga",
    wpp: "WPP-572",
    wppLabel: "WPP-NRI 572 (Samudra Hindia Barat Sumatra)",
    zoneBand: "0–2 mil (Pesisir & Muara)",
    fleetAdvice:
      "Perahu tradisional & motor tempel pesisir; pantau alun sore hari.",
    fishingGrounds:
      "Pesisir Lhoknga, Ujong Pancu & perairan karang Aceh Besar.",
    emergencyPhone: "0811-6800-1103",
    fish: ["Tuna", "Lemuru", "Layang"],
    wave: "0,7 – 1,1 m",
    waveHeightNum: 0.9,
    weather: "Cerah berawan",
    weatherCode: 2,
    wind: "9–13 knot",
    windKnotNum: 11,
    windDirection: "Barat Daya",
    seaTemp: "28,6°C",
    currentSpeed: "0,9 knot",
    vesselAdvice:
      "Pantau alun gelombang Samudra Hindia sebelum berangkat melaut.",
    status: "aman",
    note: "Alun gelombang Samudra Hindia dapat berubah pada sore hari.",
    telemetry: { ...DEFAULT_TELEMETRY, windDeg: 225 },
    hourly: buildFallbackHourly(0.9, 11),
    daily5: buildFallbackDaily(),
    tomorrow: { ...DEFAULT_TOMORROW },
    x: 44,
    y: 98,
  },
  {
    id: "sabang",
    name: "Sabang / Pulau Weh",
    shortLabel: "Sabang",
    area: "Kota Sabang",
    lhok: "Panglima Laot Lhok Sabang",
    wpp: "WPP-571",
    wppLabel: "WPP-NRI 571 (Selat Malaka & Laut Andaman)",
    zoneBand: ">12 mil (Laut Lepas / ZEE)",
    fleetAdvice:
      "Kapal motor & armada pelagis besar; hindari zona konservasi inti.",
    fishingGrounds: "Perairan Sabang, Ujung Bau & alur utara Pulau Weh.",
    emergencyPhone: "0811-6800-1104",
    fish: ["Kerapu", "Cakalang", "Tuna"],
    wave: "0,6 – 1,1 m",
    waveHeightNum: 0.85,
    weather: "Cerah berawan",
    weatherCode: 2,
    wind: "9–13 knot",
    windKnotNum: 11,
    windDirection: "Utara",
    seaTemp: "29,1°C",
    currentSpeed: "1,1 knot",
    vesselAdvice: "Perhatikan arus selat di sekitar Ujung Bau dan Pulau Rondo.",
    status: "aman",
    note: "Zona inti Taman Wisata Perairan Pulau Weh tertutup untuk penangkapan.",
    telemetry: { ...DEFAULT_TELEMETRY, windDeg: 0 },
    hourly: buildFallbackHourly(0.8, 11),
    daily5: buildFallbackDaily(),
    tomorrow: { ...DEFAULT_TOMORROW },
    x: 102,
    y: 28,
  },
  {
    id: "lhokseumawe-pusong",
    name: "Perairan Pusong, Lhokseumawe",
    shortLabel: "Lhokseumawe",
    area: "Lhokseumawe & Aceh Utara",
    lhok: "Panglima Laot Lhok Lhokseumawe",
    wpp: "WPP-571",
    wppLabel: "WPP-NRI 571 (Selat Malaka & Laut Andaman)",
    zoneBand: "2–12 mil (Perairan Pantai)",
    fleetAdvice:
      "Kapal motor sedang (jaring insang, pukat cincin kecil & rumpon).",
    fishingGrounds: "Perairan Pusong, Seunuddon & gugusan rumpon Selat Malaka.",
    emergencyPhone: "0811-6800-1106",
    fish: ["Tongkol", "Kembung", "Layang", "Udang"],
    wave: "0,4 – 0,9 m",
    waveHeightNum: 0.65,
    weather: "Cerah berawan",
    weatherCode: 1,
    wind: "6–10 knot",
    windKnotNum: 8,
    windDirection: "Timur Laut",
    seaTemp: "29,5°C",
    currentSpeed: "0,5 knot",
    vesselAdvice:
      "Kaya ikan pelagis kecil di Selat Malaka; banyak nelayan memancing di sekitar rumpon Pusong & Seunuddon.",
    status: "aman",
    note: "Jaga jarak aman dari alur pelayaran kapal niaga di Selat Malaka.",
    telemetry: { ...DEFAULT_TELEMETRY, windDeg: 45 },
    hourly: buildFallbackHourly(0.6, 8),
    daily5: buildFallbackDaily(),
    tomorrow: { ...DEFAULT_TOMORROW },
    x: 278,
    y: 112,
  },
  {
    id: "idi-rayeuk",
    name: "Perairan Idi Rayeuk",
    shortLabel: "Idi Rayeuk",
    area: "Aceh Timur",
    lhok: "Panglima Laot Lhok Idi Rayeuk",
    wpp: "WPP-571",
    wppLabel: "WPP-NRI 571 (Selat Malaka & Laut Andaman)",
    zoneBand: "0–2 mil (Pesisir & Muara)",
    fleetAdvice:
      "Perahu pesisir & kapal motor pantai timur (bubu, jaring & pukat).",
    fishingGrounds:
      "Pesisir Idi Rayeuk, muara/kuala & perairan dangkal Aceh Timur.",
    emergencyPhone: "0811-6800-1107",
    fish: ["Bawal", "Tenggiri", "Udang", "Ikan Demersal"],
    wave: "0,4 – 0,8 m",
    waveHeightNum: 0.6,
    weather: "Cerah berawan",
    weatherCode: 1,
    wind: "6–10 knot",
    windKnotNum: 8,
    windDirection: "Timur Laut",
    seaTemp: "29,4°C",
    currentSpeed: "0,5 knot",
    vesselAdvice:
      "Sentra tangkapan pantai timur untuk bawal, tenggiri, udang & ikan demersal.",
    status: "aman",
    note: "Perhatikan kedangkalan alur muara saat air surut rendah.",
    telemetry: { ...DEFAULT_TELEMETRY, windDeg: 45 },
    hourly: buildFallbackHourly(0.6, 8),
    daily5: buildFallbackDaily(),
    tomorrow: { ...DEFAULT_TOMORROW },
    x: 326,
    y: 152,
  },
  {
    id: "kuala-langsa",
    name: "Kuala Langsa",
    shortLabel: "Langsa",
    area: "Kota Langsa",
    lhok: "Panglima Laot Lhok Kuala Langsa",
    wpp: "WPP-571",
    wppLabel: "WPP-NRI 571 (Selat Malaka & Laut Andaman)",
    zoneBand: "0–2 mil (Pesisir & Muara)",
    fleetAdvice:
      "Perahu tradisional & kapal motor kecil pesisir/muara Selat Malaka.",
    fishingGrounds:
      "Alur Kuala Langsa, kawasan mangrove & perairan pantai timur.",
    emergencyPhone: "0811-6800-1111",
    fish: ["Udang", "Rajungan", "Bawal", "Ikan Demersal"],
    wave: "0,3 – 0,7 m",
    waveHeightNum: 0.5,
    weather: "Cerah berawan",
    weatherCode: 1,
    wind: "5–9 knot",
    windKnotNum: 7,
    windDirection: "Timur Laut",
    seaTemp: "29,4°C",
    currentSpeed: "0,4 knot",
    vesselAdvice:
      "Perairan relatif terlindungi di pantai timur; cocok untuk udang, rajungan & ikan dasar.",
    status: "aman",
    note: "Jaga kelestarian ekosistem bakau & muara sekitar Kuala Langsa.",
    telemetry: { ...DEFAULT_TELEMETRY, windDeg: 45 },
    hourly: buildFallbackHourly(0.5, 7),
    daily5: buildFallbackDaily(),
    tomorrow: { ...DEFAULT_TOMORROW },
    x: 356,
    y: 184,
  },
  {
    id: "meulaboh",
    name: "Perairan Meulaboh",
    shortLabel: "Meulaboh",
    area: "Aceh Barat (Ujong Kareung)",
    lhok: "Panglima Laot Lhok Meulaboh",
    wpp: "WPP-572",
    wppLabel: "WPP-NRI 572 (Samudra Hindia Barat Sumatra)",
    zoneBand: "2–12 mil (Perairan Pantai)",
    fleetAdvice:
      "Kapal motor sedang; pantau swell Samudra Hindia sebelum berangkat.",
    fishingGrounds: "Perairan Meulaboh, Ujong Kareung & pesisir barat Aceh.",
    emergencyPhone: "0811-6800-1105",
    fish: ["Kerapu", "Tongkol", "Udang Windu", "Cumi-cumi"],
    wave: "0,8 – 1,2 m",
    waveHeightNum: 1.0,
    weather: "Cerah berawan",
    weatherCode: 2,
    wind: "10–14 knot",
    windKnotNum: 12,
    windDirection: "Barat Daya",
    seaTemp: "28,5°C",
    currentSpeed: "1,0 knot",
    vesselAdvice:
      "Lokasi utama ikan karang & pelagis pesisir barat; pantau gelombang Samudra Hindia.",
    status: "aman",
    note: "Selalu ikuti arahan Panglima Laot Lhok Meulaboh.",
    telemetry: { ...DEFAULT_TELEMETRY, windDeg: 225 },
    hourly: buildFallbackHourly(1.0, 12),
    daily5: buildFallbackDaily(),
    tomorrow: { ...DEFAULT_TOMORROW },
    x: 162,
    y: 236,
  },
  {
    id: "aceh-selatan",
    name: "Pulau Dua, Aceh Selatan",
    shortLabel: "Aceh Selatan",
    area: "Aceh Selatan",
    lhok: "Panglima Laot Lhok Tapaktuan",
    wpp: "WPP-572",
    wppLabel: "WPP-NRI 572 (Samudra Hindia Barat Sumatra)",
    zoneBand: ">12 mil (Laut Lepas / ZEE)",
    fleetAdvice:
      "Kapal motor sedang–besar (>30 GT untuk lepas); cek prakiraan swell barat.",
    fishingGrounds:
      "Perairan Pulau Dua, Tapaktuan & lepas pantai selatan Aceh.",
    emergencyPhone: "0811-6800-1108",
    fish: ["Tuna Sirip Kuning", "Cakalang", "Kerapu", "Ikan Karang"],
    wave: "0,9 – 1,4 m",
    waveHeightNum: 1.15,
    weather: "Cerah berawan",
    weatherCode: 2,
    wind: "10–15 knot",
    windKnotNum: 12,
    windDirection: "Barat Daya",
    seaTemp: "28,7°C",
    currentSpeed: "0,9 knot",
    vesselAdvice:
      "Perairan selatan dengan potensi ikan karang & pelagis besar; perahu kecil waspada alun.",
    status: "aman",
    note: "Utamakan keselamatan awak kapal saat melintasi perairan terbuka selatan.",
    telemetry: { ...DEFAULT_TELEMETRY, windDeg: 225 },
    hourly: buildFallbackHourly(1.1, 12),
    daily5: buildFallbackDaily(),
    tomorrow: { ...DEFAULT_TOMORROW },
    x: 256,
    y: 336,
  },
  {
    id: "simeulue",
    name: "Kepulauan Simeulue",
    shortLabel: "Simeulue",
    area: "Kabupaten Simeulue",
    lhok: "Panglima Laot Lhok Sinabang",
    wpp: "WPP-572",
    wppLabel: "WPP-NRI 572 (Samudra Hindia Barat Sumatra)",
    zoneBand: ">12 mil (Laut Lepas / ZEE)",
    fleetAdvice:
      "Armada tangkap kepulauan & kapal pelagis besar; pantau swell Samudra Hindia.",
    fishingGrounds: "Sinabang, Teluk Dalam, Pulau Mincau & perairan Simeulue.",
    emergencyPhone: "0811-6800-1109",
    fish: ["Lobster", "Kerapu", "Tuna", "Cakalang"],
    wave: "1,0 – 1,5 m",
    waveHeightNum: 1.2,
    weather: "Cerah berawan",
    weatherCode: 2,
    wind: "10–15 knot",
    windKnotNum: 13,
    windDirection: "Barat Daya",
    seaTemp: "28,9°C",
    currentSpeed: "1,0 knot",
    vesselAdvice:
      "Berbatasan langsung dengan Samudra Hindia; lumbung lobster, kerapu & tuna.",
    status: "aman",
    note: "Perhatikan perubahan cuaca cepat di sisi barat kepulauan Simeulue.",
    telemetry: { ...DEFAULT_TELEMETRY, windDeg: 225 },
    hourly: buildFallbackHourly(1.1, 13),
    daily5: buildFallbackDaily(),
    tomorrow: { ...DEFAULT_TOMORROW },
    x: 112,
    y: 382,
  },
  {
    id: "danau-laut-tawar",
    name: "Danau Laut Tawar",
    shortLabel: "Laut Tawar",
    area: "Aceh Tengah (Takengon)",
    lhok: "Kelompok Nelayan Perairan Darat Lut Tawar",
    wpp: "WPP-PD",
    wppLabel: "WPP-PD (Perairan Darat / Danau)",
    zoneBand: "Perairan Darat (Danau)",
    fleetAdvice: "Sampan / perahu dayung & motor tempel kecil skala danau.",
    fishingGrounds: "Danau Laut Tawar (Lut Tawar, Bebesen & Kebayakan).",
    emergencyPhone: "0811-6800-1110",
    fish: ["Ikan Depik", "Nila", "Mas", "Pora-pora"],
    wave: "0,1 – 0,3 m",
    waveHeightNum: 0.2,
    weather: "Cerah berawan",
    weatherCode: 1,
    wind: "4–8 knot",
    windKnotNum: 6,
    windDirection: "Timur",
    seaTemp: "21,5°C",
    currentSpeed: "0,2 knot",
    vesselAdvice:
      "Perairan tawar dataran tinggi; waspada angin kencang dan kabut di tengah danau.",
    status: "aman",
    note: "Perairan darat skala kecil; jaga kelestarian stok ikan endemik danau.",
    telemetry: {
      ...DEFAULT_TELEMETRY,
      airTemp: 22,
      feelsLike: 22,
      windDeg: 90,
    },
    hourly: buildFallbackHourly(0.2, 6),
    daily5: buildFallbackDaily(),
    tomorrow: { ...DEFAULT_TOMORROW },
    x: 244,
    y: 234,
  },
];

export const ZONE_STATUS_LABEL: Record<ZoneStatus | "pantang", string> = {
  aman: "Aman Melaut",
  waspada: "Waspada Gelombang & Angin",
  bahaya: "Bahaya / Dilarang Melaut",
  pantang: "Pantang Melaut (Hukom Adat)",
};

export const ZONE_COORDS: Record<string, { lat: number; lon: number }> = {
  lampulo: { lat: 5.59, lon: 95.32 },
  "pulo-aceh": { lat: 5.74, lon: 95.08 },
  lhoknga: { lat: 5.46, lon: 95.22 },
  sabang: { lat: 5.9, lon: 95.32 },
  "lhokseumawe-pusong": { lat: 5.19, lon: 97.14 },
  "idi-rayeuk": { lat: 4.94, lon: 97.77 },
  "kuala-langsa": { lat: 4.53, lon: 98.02 },
  meulaboh: { lat: 4.12, lon: 96.11 },
  "aceh-selatan": { lat: 3.25, lon: 97.17 },
  simeulue: { lat: 2.55, lon: 96.22 },
  "danau-laut-tawar": { lat: 4.62, lon: 96.91 },
};

export function interpretWeather(code: number): string {
  if (code === 0) return "Cerah";
  if (code <= 3) return "Cerah berawan";
  if (code <= 48) return "Berkabut";
  if (code <= 55) return "Gerimis";
  if (code <= 67) return "Hujan ringan";
  if (code <= 82) return "Hujan deras";
  return "Badai petir";
}

function interpretUv(uv: number): string {
  if (uv < 3) return "Lemah";
  if (uv < 6) return "Sedang";
  if (uv < 8) return "Tinggi";
  if (uv < 11) return "Sangat Tinggi";
  return "Ekstrem";
}

function degToCompass(deg: number): string {
  const dirs = [
    "Utara",
    "Timur Laut",
    "Timur",
    "Tenggara",
    "Selatan",
    "Barat Daya",
    "Barat",
    "Barat Laut",
  ];
  return dirs[Math.round(deg / 45) % 8];
}

function classifyMarine(
  waveM: number,
  windKn: number,
  wCode: number,
): ZoneStatus {
  if (waveM >= 2.0 || windKn >= 22) return "bahaya";
  if (wCode >= 95 && (waveM >= 1.5 || windKn >= 18)) return "bahaya";
  if (waveM >= 1.25 || windKn >= 15 || wCode >= 61 || wCode >= 95) {
    return "waspada";
  }
  return "aman";
}

export async function syncLiveMarineWeather(): Promise<
  Record<string, ZoneStatus>
> {
  const autoStatuses: Record<string, ZoneStatus> = {};

  await Promise.all(
    ZONES.map(async (z) => {
      const c = ZONE_COORDS[z.id];
      if (!c) return;
      try {
        const isFreshwater = z.wpp === "WPP-PD";
        const [marineRes, weatherRes] = await Promise.all([
          isFreshwater
            ? Promise.resolve(null)
            : fetch(
                `https://marine-api.open-meteo.com/v1/marine?latitude=${c.lat}&longitude=${c.lon}&current=wave_height,sea_surface_temperature,ocean_current_velocity&hourly=wave_height&forecast_days=5&timezone=Asia%2FJakarta`,
              ),
          fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,uv_index&hourly=temperature_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&wind_speed_unit=kn&forecast_days=5&timezone=Asia%2FJakarta`,
          ),
        ]);
        const marine = marineRes ? await marineRes.json() : null;
        const weather = await weatherRes.json();

        const waveM: number = isFreshwater
          ? 0.2
          : (marine?.current?.wave_height ?? z.waveHeightNum);
        const seaTemp: number = isFreshwater
          ? 21.5
          : (marine?.current?.sea_surface_temperature ?? 29.0);
        const currentVel: number = isFreshwater
          ? 0.1
          : (marine?.current?.ocean_current_velocity ?? 0.4);
        const windKn: number = Math.round(
          weather?.current?.wind_speed_10m ?? z.windKnotNum,
        );
        const windDeg: number = weather?.current?.wind_direction_10m ?? 270;
        const wCode: number = weather?.current?.weather_code ?? 1;

        const airTemp: number = Math.round(
          weather?.current?.temperature_2m ?? 30,
        );
        const feelsLike: number = Math.round(
          weather?.current?.apparent_temperature ?? airTemp + 3,
        );
        const humidity: number = Math.round(
          weather?.current?.relative_humidity_2m ?? 75,
        );
        const uvRaw: number = weather?.current?.uv_index ?? 2;
        const uvIndex = Math.max(0, Math.round(uvRaw));
        const pressureHpa: number = Math.round(
          weather?.current?.surface_pressure ?? 1011,
        );

        const sunriseRaw: string =
          weather?.daily?.sunrise?.[0] ?? "2026-01-01T06:34";
        const sunsetRaw: string =
          weather?.daily?.sunset?.[0] ?? "2026-01-01T18:24";

        z.waveHeightNum = +waveM.toFixed(2);
        z.wave = isFreshwater
          ? "0,1 – 0,3 m"
          : `${Math.max(0.2, +(waveM - 0.15).toFixed(1))} – ${(waveM + 0.25).toFixed(1)} m`;
        z.windKnotNum = windKn;
        z.wind = `${Math.max(2, windKn - 2)}–${windKn + 2} knot`;
        z.windDirection = degToCompass(windDeg);
        z.seaTemp = `${seaTemp.toFixed(1)}°C`;
        z.currentSpeed = `${(currentVel * 1.94384).toFixed(1)} knot`;
        z.weatherCode = wCode;
        z.weather = interpretWeather(wCode);

        z.telemetry = {
          airTemp,
          feelsLike,
          humidity,
          uvIndex,
          uvLabel: interpretUv(uvRaw),
          pressureHpa,
          windDeg,
          sunrise: sunriseRaw.slice(11, 16),
          sunset: sunsetRaw.slice(11, 16),
        };

        const st = classifyMarine(waveM, windKn, wCode);
        z.status = st;
        autoStatuses[z.id] = st;

        if (st === "bahaya") {
          z.vesselAdvice =
            "DILARANG MELAUT — Gelombang tinggi & angin kencang membahayakan seluruh kapal.";
        } else if (st === "waspada") {
          z.vesselAdvice =
            "Waspada — Perahu kecil < 5 GT disarankan menunda keberangkatan ke laut lepas.";
        } else {
          z.vesselAdvice = isFreshwater
            ? "Aman untuk perahu danau. Tetap waspada angin & kabut permukaan air."
            : "Aman melaut untuk seluruh ukuran kapal nelayan. Tetap pantau perubahan cuaca.";
        }

        const hTimes: string[] = weather?.hourly?.time ?? [];
        const hTemps: number[] = weather?.hourly?.temperature_2m ?? [];
        const hWaves: number[] = marine?.hourly?.wave_height ?? [];
        const hWinds: number[] = weather?.hourly?.wind_speed_10m ?? [];
        const hCodes: number[] = weather?.hourly?.weather_code ?? [];

        const wibDate = new Date(Date.now() + 7 * 60 * 60 * 1000);
        const wibHourPrefix = wibDate.toISOString().slice(0, 13);
        const todayIsoDate = wibDate.toISOString().slice(0, 10);

        let startIdx = hTimes.findIndex((t) => t.startsWith(wibHourPrefix));
        if (startIdx < 0) startIdx = 0;

        const next24: HourlyForecast[] = [];
        for (let offset = 0; offset < 24; offset++) {
          const idx = startIdx + offset;
          if (!hTimes[idx]) break;
          const iso = hTimes[idx];
          const hhmm = iso.slice(11, 16);
          const datePart = iso.slice(0, 10);
          const isNextDay = datePart !== todayIsoDate;
          const [, mm, dd] = datePart.split("-");

          const isNowSlot = offset === 0;
          const wv = isFreshwater
            ? 0.2
            : isNowSlot
              ? +waveM.toFixed(1)
              : +(hWaves[idx] ?? waveM).toFixed(1);
          const wn = isNowSlot ? windKn : Math.round(hWinds[idx] ?? windKn);
          const cd = isNowSlot ? wCode : (hCodes[idx] ?? wCode);
          const tp = isNowSlot ? airTemp : Math.round(hTemps[idx] ?? airTemp);
          const slotStatus = isNowSlot ? st : classifyMarine(wv, wn, cd);

          next24.push({
            isoTime: iso,
            time: isNowSlot ? "Sekarang" : hhmm,
            isNow: isNowSlot,
            isNextDay,
            dayTag:
              hhmm === "00:00" ? `${Number(dd)}/${Number(mm)}` : undefined,
            tempC: tp,
            waveM: wv,
            windKn: wn,
            weatherCode: cd,
            weather: interpretWeather(cd),
            status: slotStatus,
          });
        }
        if (next24.length > 0) z.hourly = next24;

        const dDates: string[] = weather?.daily?.time ?? [];
        const dCodes: number[] = weather?.daily?.weather_code ?? [];
        const dMaxT: number[] = weather?.daily?.temperature_2m_max ?? [];
        const dMinT: number[] = weather?.daily?.temperature_2m_min ?? [];

        if (dDates.length > 0) {
          z.daily5 = dDates.slice(0, 5).map((dIso, dIdx) => {
            const dayIndices = hTimes
              .map((t, i) => (t.startsWith(dIso) ? i : -1))
              .filter((i) => i !== -1);

            const dayWaves = isFreshwater
              ? [0.2]
              : dayIndices.length > 0
                ? dayIndices.map((i) => hWaves[i] ?? waveM)
                : [waveM];
            const dayWinds =
              dayIndices.length > 0
                ? dayIndices.map((i) => hWinds[i] ?? windKn)
                : [windKn];

            const minW = Math.min(...dayWaves);
            const maxW = Math.max(...dayWaves);
            const maxWnd = Math.round(Math.max(...dayWinds));
            const code = dCodes[dIdx] ?? wCode;

            const parsedDate = new Date(`${dIso}T12:00:00+07:00`);
            const dayName =
              dIdx === 0
                ? "Hari ini"
                : dIdx === 1
                  ? "Besok"
                  : parsedDate.toLocaleDateString("id-ID", {
                      weekday: "short",
                    });
            const [, mStr, dStr] = dIso.split("-");

            return {
              dateIso: dIso,
              dayName,
              dateShort: `${Number(dStr)}/${Number(mStr)}`,
              weatherCode: code,
              weather: interpretWeather(code),
              minTemp: Math.round(dMinT[dIdx] ?? 24),
              maxTemp: Math.round(dMaxT[dIdx] ?? 31),
              minWave: +minW.toFixed(1),
              maxWave: +maxW.toFixed(1),
              maxWindKn: maxWnd,
              status: classifyMarine(maxW, maxWnd, code),
            };
          });
        }

        const tomorrowDateObj = new Date(Date.now() + 31 * 60 * 60 * 1000);
        const tomorrowIsoDate = tomorrowDateObj.toISOString().slice(0, 10);
        const tmrLabel = tomorrowDateObj.toLocaleDateString("id-ID", {
          weekday: "long",
          day: "numeric",
          month: "short",
        });

        const tmrIndices = hTimes
          .map((t, idx) => (t.startsWith(tomorrowIsoDate) ? idx : -1))
          .filter((idx) => idx !== -1);

        if (tmrIndices.length > 0) {
          const tWaves = isFreshwater
            ? tmrIndices.map(() => 0.2)
            : tmrIndices.map((i) => hWaves[i] ?? waveM);
          const tWinds = tmrIndices.map((i) => hWinds[i] ?? windKn);
          const tCodes = tmrIndices.map((i) => hCodes[i] ?? wCode);

          const minWave = Math.min(...tWaves);
          const maxWave = Math.max(...tWaves);
          const minWind = Math.round(Math.min(...tWinds));
          const maxWind = Math.round(Math.max(...tWinds));
          const worstCode = Math.max(...tCodes);
          const tmrStatus = classifyMarine(maxWave, maxWind, worstCode);

          const tmrHourly: HourlyForecast[] = tmrIndices.map((idx) => {
            const iso = hTimes[idx];
            const wv = isFreshwater ? 0.2 : +(hWaves[idx] ?? waveM).toFixed(1);
            const wn = Math.round(hWinds[idx] ?? windKn);
            const cd = hCodes[idx] ?? wCode;
            const tp = Math.round(hTemps[idx] ?? airTemp);
            return {
              isoTime: iso,
              time: `${iso.slice(11, 16)}`,
              isNextDay: true,
              tempC: tp,
              waveM: wv,
              windKn: wn,
              weatherCode: cd,
              weather: interpretWeather(cd),
              status: classifyMarine(wv, wn, cd),
            };
          });

          z.tomorrow = {
            dateLabel: `Besok (${tmrLabel})`,
            waveRange: `${minWave.toFixed(1)} – ${maxWave.toFixed(1)} m`,
            windRange: `${minWind}–${maxWind} knot`,
            weather: interpretWeather(worstCode),
            status: tmrStatus,
            advice:
              tmrStatus === "aman"
                ? "Cuaca besok diprediksi tenang & bersahabat. Nelayan dapat menyiapkan bahan bakar, es, dan alat tangkap untuk melaut besok."
                : tmrStatus === "waspada"
                  ? "Besok berpotensi gelombang & angin meningkat. Cek rincian jam di bawah untuk memilih jam berangkat paling aman."
                  : "Besok berpotensi cuaca buruk / gelombang tinggi. Tunda rencana melaut besok dan pantau arahan Panglima Laot.",
            hourly: tmrHourly,
          };
        }
      } catch {
        // Tetap pakai data cadangan jika offline
      }
    }),
  );

  return autoStatuses;
}
