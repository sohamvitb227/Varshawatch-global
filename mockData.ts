
export type Severity = "critical" | "high" | "watch" | "safe";

export type WaterLevelReading = {
  value: number;
  unit: string;
  stationName: string;
  stationId: string;
  observedAt: string;
  source: string;
  sourceUrl: string;
  distanceKm: number;
};

export type RiverDischargeReading = {
  value: number;
  unit: "m³/s";
  modelDate: string;
  model: string;
  source: string;
  sourceUrl: string;
  gridLatitude: number;
  gridLongitude: number;
  forecast: {
    date: string;
    value: number;
  }[];
};

export type FloodEvent = {
  id: number;
  name: string;
  country: string;
  region: string;
  severity: Severity;
  level: string;
  waterLevel?: WaterLevelReading | null;
  riverDischarge?: RiverDischargeReading | null;
  rainfall: string;
  updated: string;
  latitude: number;
  longitude: number;
};


export const events: FloodEvent[] = [
  {
    id: 1,
    name: "Brahmaputra Basin",
    country: "India · Assam",
    region: "Asia",
    severity: "critical",
    level: "6.42 m",
    rainfall: "48 mm/h",
    updated: "2 min ago",
    latitude: 26.14,
    longitude: 91.74
  },
  {
    id: 2,
    name: "Jamuna River",
    country: "Bangladesh · Sirajganj",
    region: "Asia",
    severity: "high",
    level: "13.08 m",
    rainfall: "32 mm/h",
    updated: "6 min ago",
    latitude: 24.45,
    longitude: 89.70
  },
  {
    id: 3,
    name: "Lower Mississippi",
    country: "USA · Louisiana",
    region: "North America",
    severity: "watch",
    level: "4.18 m",
    rainfall: "16 mm/h",
    updated: "11 min ago",
    latitude: 29.95,
    longitude: -90.07
  },
  {
    id: 4,
    name: "Po River Basin",
    country: "Italy · Emilia-Romagna",
    region: "Europe",
    severity: "high",
    level: "3.76 m",
    rainfall: "27 mm/h",
    updated: "4 min ago",
    latitude: 44.49,
    longitude: 11.34
  },
  {
    id: 5,
    name: "Niger Delta",
    country: "Nigeria · Bayelsa",
    region: "Africa",
    severity: "watch",
    level: "2.91 m",
    rainfall: "19 mm/h",
    updated: "18 min ago",
    latitude: 4.92,
    longitude: 6.26
  },
  {
    id: 6,
    name: "Rio Grande do Sul",
    country: "Brazil · Porto Alegre",
    region: "South America",
    severity: "critical",
    level: "5.83 m",
    rainfall: "56 mm/h",
    updated: "1 min ago",
    latitude: -30.03,
    longitude: -51.23
  },
  {
    id: 7,
    name: "Mekong Delta",
    country: "Vietnam · Can Tho",
    region: "Asia",
    severity: "safe",
    level: "1.24 m",
    rainfall: "4 mm/h",
    updated: "23 min ago",
    latitude: 10.04,
    longitude: 105.78
  },
  {
    id: 8,
    name: "Queensland Coast",
    country: "Australia · Cairns",
    region: "Oceania",
    severity: "watch",
    level: "2.17 m",
    rainfall: "21 mm/h",
    updated: "9 min ago",
    latitude: -16.92,
    longitude: 145.77
  }
];

export const rainfall = [
  { time: "00:00", rain: 8, forecast: 8 },
  { time: "03:00", rain: 12, forecast: 12 },
  { time: "06:00", rain: 18, forecast: 18 },
  { time: "09:00", rain: 31, forecast: 31 },
  { time: "12:00", rain: 26, forecast: 35 },
  { time: "15:00", rain: 0, forecast: 42 },
  { time: "18:00", rain: 0, forecast: 28 },
  { time: "21:00", rain: 0, forecast: 19 }
];

export const sensorReadings = [
  { name: "River level", value: "6.42", unit: "m", status: "Rising", icon: "waves" },
  { name: "Rainfall rate", value: "48.0", unit: "mm/h", status: "Heavy", icon: "cloud-rain" },
  { name: "Soil saturation", value: "87", unit: "%", status: "Elevated", icon: "droplets" },
  { name: "Device battery", value: "92", unit: "%", status: "Healthy", icon: "battery-full" }
];
