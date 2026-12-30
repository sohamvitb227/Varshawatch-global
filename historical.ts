
export type HistoricalFloodEvent = {
  id: string;
  name: string;
  country: string;
  alertLevel: "Red" | "Orange" | "Green";
  date: string;
};

type GDACSFeature = {
  properties?: {
    eventid?: number | string;
    episodeid?: number | string;
    name?: string;
    country?: string;
    alertlevel?: string;
    fromdate?: string;
    todate?: string;
  };
};

type GDACSResponse = {
  features?: GDACSFeature[];
};

const GDACS_API_URL =
  "https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH";

export async function fetchHistoricalFloods(
  year: number
): Promise<HistoricalFloodEvent[]> {
  const currentYear = new Date().getUTCFullYear();

  if (!Number.isInteger(year) || year < 2000 || year > currentYear) {
    return [];
  }

  const fromDate = `${year}-01-01`;

  const today = new Date().toISOString().slice(0, 10);

  const toDate =
    year === currentYear ? today : `${year}-12-31`;

  const allEvents: HistoricalFloodEvent[] = [];
  const seen = new Set<string>();

  const alertLevels = ["red", "orange", "green"];
  const pageSize = 100;
  const maxPages = 10;

  // Fetch each alert level separately
  for (const alertLevel of alertLevels) {
    let pageNumber = 1;

    while (pageNumber <= maxPages) {
      const params = new URLSearchParams({
        eventlist: "FL",
        fromdate: fromDate,
        todate: toDate,
        alertlevel: alertLevel,
        pagesize: String(pageSize),
        pagenumber: String(pageNumber),
      });

      const response = await fetch(
        `${GDACS_API_URL}?${params.toString()}`
      );

      if (!response.ok) {
        const errorDetails = await response.text();

        console.error(
          `GDACS ${alertLevel} request failed:`,
          response.status,
          errorDetails
        );

        throw new Error(
          `GDACS ${alertLevel} API error: ${response.status}`
        );
      }

      const data = (await response.json()) as GDACSResponse;
      const features = data.features ?? [];

      if (features.length === 0) {
        break;
      }

      for (const feature of features) {
        const properties = feature.properties;

        if (!properties) continue;

        const actualAlert = properties.alertlevel?.toLowerCase();

        if (
          actualAlert !== "red" &&
          actualAlert !== "orange" &&
          actualAlert !== "green"
        ) {
          continue;
        }

        const id = [
          properties.eventid ?? "unknown",
          properties.episodeid ?? "0",
        ].join("-");

        if (seen.has(id)) continue;

        seen.add(id);

        allEvents.push({
          id,
          name: properties.name || "Unnamed flood event",
          country: properties.country || "Unknown",
          alertLevel:
            actualAlert === "red"
              ? "Red"
              : actualAlert === "orange"
              ? "Orange"
              : "Green",
          date: properties.fromdate || properties.todate || "",
        });
      }

      if (features.length < pageSize) {
        break;
      }

      pageNumber++;
    }
  }

  return allEvents.sort(
    (a, b) =>
      new Date(b.date).getTime() -
      new Date(a.date).getTime()
  );
}
