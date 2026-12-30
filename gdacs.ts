
import type { FloodEvent } from "./mockData";

const GDACS_URL =
  "https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH";

type GDACSFeature = {
  geometry?: {
    type?: string;
    coordinates?: number[];
  };
  properties?: {
    eventtype?: string;
    eventid?: number | string;
    episodeid?: number | string;
    name?: string;
    description?: string;
    alertlevel?: string;
    country?: string;
    fromdate?: string;
    todate?: string;
    datemodified?: string;
    iso3?: string;
    source?: string;
    iscurrent?: boolean | string;
  };
};

type GDACSResponse = {
  type?: string;
  features?: GDACSFeature[];
};

function getRegion(country: string): string {
  const value = country.toLowerCase();

  const asia = [
    "india", "bangladesh", "pakistan", "nepal",
    "china", "japan", "indonesia", "vietnam",
    "thailand", "malaysia", "philippines",
    "sri lanka", "myanmar", "afghanistan",
    "iran", "iraq", "cambodia", "laos"
  ];

  const europe = [
    "italy", "france", "germany", "spain",
    "portugal", "ireland", "united kingdom",
    "slovenia", "croatia", "greece",
    "netherlands", "belgium", "romania"
  ];

  const africa = [
    "nigeria", "south africa", "uganda",
    "kenya", "ethiopia", "mozambique",
    "tanzania", "sudan", "ghana"
  ];

  const northAmerica = [
    "united states", "usa", "canada", "mexico"
  ];

  const southAmerica = [
    "brazil", "peru", "bolivia", "ecuador",
    "argentina", "chile", "colombia",
    "venezuela", "uruguay", "paraguay"
  ];

  if (asia.some(item => value.includes(item))) return "Asia";
  if (europe.some(item => value.includes(item))) return "Europe";
  if (africa.some(item => value.includes(item))) return "Africa";
  if (northAmerica.some(item => value.includes(item))) return "North America";
  if (southAmerica.some(item => value.includes(item))) return "South America";

  if (
    value.includes("australia") ||
    value.includes("new zealand") ||
    value.includes("fiji")
  ) return "Oceania";

  return "Other";
}


function mapSeverity(alertLevel: string): FloodEvent["severity"] {
  switch (alertLevel.trim().toLowerCase()) {
    case "red":
      return "critical";

    case "orange":
      return "high";

    case "green":
      return "safe";

    default:
      console.warn("Unknown GDACS alert level:", alertLevel);
      return "watch";
  }
}

function isCurrent(value: boolean | string | undefined): boolean {
  return value === true || String(value).toLowerCase() === "true";
}

function formatUpdated(value?: string): string {
  if (!value) return "Time unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString();
}

export async function fetchGDACSFloodEvents(): Promise<FloodEvent[]> {
  const today = new Date();
  const from = new Date();

  // Search the previous 30 days
  from.setDate(today.getDate() - 30);

  const params = new URLSearchParams({
    eventlist: "FL",
    fromdate: from.toISOString().slice(0, 10),
    todate: today.toISOString().slice(0, 10),
    alertlevel: "red;orange;green"
  });

  const response = await fetch(`${GDACS_URL}?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`GDACS request failed: ${response.status}`);
  }

  const data = (await response.json()) as GDACSResponse;

  if (!Array.isArray(data.features)) {
    throw new Error("Invalid response received from GDACS.");
  }

  return data.features
    .filter(feature => {
      const properties = feature.properties;

      return (
        properties?.eventtype === "FL" &&
        isCurrent(properties.iscurrent) &&
        feature.geometry?.type === "Point" &&
        Array.isArray(feature.geometry.coordinates) &&
        feature.geometry.coordinates.length >= 2
      );
    })
    .map((feature, index) => {
      const properties = feature.properties!;
      const coordinates = feature.geometry!.coordinates!;

      const longitude = Number(coordinates[0]);
      const latitude = Number(coordinates[1]);

      const country = properties.country || "Unknown country";
      const alertLevel = properties.alertlevel || "";

        
      return {
        id: Number(properties.eventid) || index + 1,
        name: properties.name || properties.description || "Flood event",
        country,
        region: getRegion(country),
        severity: mapSeverity(alertLevel),
        level: "Not provided by GDACS",
        rainfall: "Not provided by GDACS",
        updated: formatUpdated(
          properties.datemodified || properties.fromdate
        ),
        latitude,
        longitude
      };
    })
    .filter(event =>
      Number.isFinite(event.latitude) &&
      Number.isFinite(event.longitude) &&
      event.latitude >= -90 &&
      event.latitude <= 90 &&
      event.longitude >= -180 &&
      event.longitude <= 180
    );
}
