
export type WeatherData = {
  temperature: number;
  humidity: number;
  precipitation: number;
  rainfall: number;
  rainfall3h: number;
  precipitationProbability: number;
  windSpeed: number;
  updated: string;

  // Hourly rainfall data for the chart
  hourlyRainfall: {
    time: string;
    rainfall: number;
  }[];
};

type OpenMeteoResponse = {
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    precipitation: number;
    rain: number;
    wind_speed_10m: number;
  };

  hourly: {
    time: string[];
    rain: number[];
    precipitation_probability: number[];
  };
};


export async function fetchWeather(
  latitude: number,
  longitude: number
): Promise<WeatherData> {

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error("Invalid location coordinates");
  }

  const url = new URL(
    "https://api.open-meteo.com/v1/forecast"
  );

  url.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),

    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "precipitation",
      "rain",
      "wind_speed_10m"
    ].join(","),

    hourly: [
      "rain",
      "precipitation_probability"
    ].join(","),

    past_days: "1",
    forecast_days: "1",
    timezone: "auto"
  }).toString();


  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error(
      `Weather API error: ${response.status}`
    );
  }

  const data: OpenMeteoResponse = await response.json();


  // Find the latest hourly entry at or before current time
  const currentTime = new Date(
    data.current.time
  ).getTime();

  let currentIndex = -1;

  data.hourly.time.forEach((time, index) => {
    const timestamp = new Date(time).getTime();

    if (timestamp <= currentTime) {
      currentIndex = index;
    }
  });

  if (currentIndex < 0) {
    throw new Error("Hourly rainfall data unavailable");
  }


  // Calculate rainfall over the previous 24 hours
  function calculateRainfall(hours: number): number {
    const startIndex = Math.max(
      0,
      currentIndex - hours + 1
    );

    let total = 0;

    for (
      let i = startIndex;
      i <= currentIndex;
      i++
    ) {
      total += data.hourly.rain[i] ?? 0;
    }

    return Number(total.toFixed(2));
  }


  const rainfall24h = calculateRainfall(24);
  const rainfall3h = calculateRainfall(3);


  return {
    temperature: data.current.temperature_2m,
    humidity: data.current.relative_humidity_2m,
    precipitation: data.current.precipitation,
    rainfall: rainfall24h,
    rainfall3h: rainfall3h,
    precipitationProbability:
      data.hourly.precipitation_probability[currentIndex] ?? 0,
    windSpeed: data.current.wind_speed_10m,
    updated: data.current.time,

    // Return hourly rainfall readings for the chart
    hourlyRainfall: data.hourly.time.map((time, index) => ({
      time,
      rainfall: data.hourly.rain[index] ?? 0
    }))
  };
}