
import type {
  FloodEvent,
  RiverDischargeReading,
} from "./mockData";

const FLOOD_API_URL =
  "https://flood-api.open-meteo.com/v1/flood";

type OpenMeteoFloodResponse = {
  latitude?: number;
  longitude?: number;
  daily?: {
    time?: string[];
    river_discharge?: (number | null)[];
  };
};

export async function fetchGlobalRiverDischarge(
  event: FloodEvent
): Promise<RiverDischargeReading | null> {
  if (
    !Number.isFinite(event.latitude) ||
    !Number.isFinite(event.longitude)
  ) {
    return null;
  }

  const params = new URLSearchParams({
    latitude: String(event.latitude),
    longitude: String(event.longitude),
    daily: "river_discharge",
    past_days: "3",
    forecast_days: "7",
    timezone: "GMT",
    cell_selection: "nearest",
  });

  const response = await fetch(
    `${FLOOD_API_URL}?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error(
      `Open-Meteo Flood API error: ${response.status}`
    );
  }

  const data =
    (await response.json()) as OpenMeteoFloodResponse;

  const dates = data.daily?.time ?? [];
  const values = data.daily?.river_discharge ?? [];

  if (!dates.length || !values.length) {
    return null;
  }

  const validReadings = dates
    .map((date, index) => ({
      date,
      value: values[index],
    }))
    .filter(
      (
        reading
      ): reading is { date: string; value: number } =>
        typeof reading.value === "number" &&
        Number.isFinite(reading.value) &&
        reading.value >= 0
    );

  if (!validReadings.length) {
    return null;
  }

  const today = new Date().toISOString().slice(0, 10);

  const pastReadings = validReadings.filter(
    (reading) => reading.date <= today
  );

  const latestReading =
    pastReadings[pastReadings.length - 1] ??
    validReadings[0];

  const forecast = validReadings
    .filter((reading) => reading.date > latestReading.date)
    .map((reading) => ({
      date: reading.date,
      value: reading.value,
    }));

  return {
    value: latestReading.value,
    unit: "m³/s",
    modelDate: latestReading.date,
    model: "GloFAS v4",
    source: "Open-Meteo / Copernicus GloFAS",
    sourceUrl: "https://open-meteo.com/en/docs/flood-api",
    gridLatitude: data.latitude ?? event.latitude,
    gridLongitude: data.longitude ?? event.longitude,
    forecast,
  };
}
