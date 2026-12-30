
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  Check,
  ChevronDown,
  CloudRain,
  Command,
  Download,
  Globe2,
  Languages,
  LifeBuoy,
  MapPinned,
  Menu,
  MoreHorizontal,
  Radio,
  Search,
  ShieldCheck,
  Siren,
  Waves,
  Wind,
  X,
  Zap
} from "lucide-react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import WorldMap from "./components/WorldMap";

import {
  events,
  rainfall,
  type Severity,
  type FloodEvent
} from "./data/mockData";

import { fetchGDACSFloodEvents } from "./data/gdacs";
import { fetchGlobalRiverDischarge } from "./data/waterLevels";
import { fetchWeather, type WeatherData } from "./data/weather";

import {
  fetchHistoricalFloods,
  type HistoricalFloodEvent
} from "./data/historical";

const severityLabel: Record<Severity, string> = {
  critical: "Critical",
  high: "High risk",
  watch: "Watch",
  safe: "Low"
};

function App() {
  const [selected, setSelected] = useState(0);
  const [liveEvents, setLiveEvents] = useState<FloodEvent[]>([]);

  const [historicalYear, setHistoricalYear] = useState(
    new Date().getFullYear()
  );

  const [historicalSearch, setHistoricalSearch] = useState("");
  const [appliedHistoricalSearch, setAppliedHistoricalSearch] = useState("");
  const [historicalAlertFilter, setHistoricalAlertFilter] = useState("All");

  const [historicalSort, setHistoricalSort] = useState("Newest");

  const [historicalEvents, setHistoricalEvents] = useState<
    HistoricalFloodEvent[]
  >([]);

  const [historicalStatus, setHistoricalStatus] = useState<
    "loading" | "success" | "error"
  >("loading");

  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);

  const [weatherStatus, setWeatherStatus] = useState<
    "loading" | "success" | "error"
  >("loading");

  const [feedStatus, setFeedStatus] = useState<
    "loading" | "live" | "demo"
  >("loading");

  const [region, setRegion] = useState("All regions");
  const [horizon, setHorizon] = useState("12H");

  const [language, setLanguage] = useState<"EN" | "മലയാളം">("EN");

  const location = useLocation();
  const navigate = useNavigate();

  const activeNav =
    location.pathname === "/"
      ? "Overview"
      : location.pathname === "/flood-intelligence"
      ? "Flood intelligence"
      : location.pathname === "/sensor-network"
      ? "Sensor network"
      : location.pathname === "/response-operations"
      ? "Response operations"
      : location.pathname === "/historical-analytics"
      ? "Historical analytics"
      : "Overview";

  const [showAlert, setShowAlert] = useState(false);
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [acknowledged, setAcknowledged] = useState(false);
  const [broadcasted, setBroadcasted] = useState(false);

  // Fetch current flood events from GDACS
  useEffect(() => {
    let active = true;

    async function loadFloodEvents() {
      try {
        const data = await fetchGDACSFloodEvents();

        if (!active) return;

        const enrichedEvents = await Promise.all(
          data.map(async (event) => {
            try {
              const riverDischarge = await fetchGlobalRiverDischarge(event);

              return {
                ...event,
                riverDischarge
              };
            } catch (error) {
              console.error(
                `River data unavailable for ${event.name}:`,
                error
              );

              return {
                ...event,
                riverDischarge: null
              };
            }
          })
        );

        if (!active) return;
            console.log(
            "Flood event severities:",
            enrichedEvents.map((event) => ({
              name: event.name,
              severity: event.severity
            }))
          );

        setLiveEvents(enrichedEvents);
        setSelected(enrichedEvents[0]?.id ?? 0);
        setFeedStatus("live");
      } catch (error) {
        console.error("Unable to load GDACS data:", error);

        if (!active) return;

        setLiveEvents(events);
        setSelected(events[0]?.id ?? 0);
        setFeedStatus("demo");
      }
    }

    loadFloodEvents();

    return () => {
      active = false;
    };
  }, []);

  // Fetch historical flood events
  useEffect(() => {
    let active = true;

    async function loadHistoricalEvents() {
      setHistoricalStatus("loading");
      setHistoricalEvents([]);

      try {
        const data = await fetchHistoricalFloods(historicalYear);

        if (!active) return;

        setHistoricalEvents(data);
        setHistoricalStatus("success");
      } catch (error) {
        console.error("Unable to load historical GDACS data:", error);

        if (!active) return;

        setHistoricalEvents([]);
        setHistoricalStatus("error");
      }
    }

    loadHistoricalEvents();

    return () => {
      active = false;
    };
  }, [historicalYear]);

  // Filter current events by region and search
  const filteredEvents = useMemo(() => {
    return liveEvents.filter(
      (event) =>
        (region === "All regions" || event.region === region) &&
        `${event.name} ${event.country}`
          .toLowerCase()
          .includes(search.toLowerCase())
    );
  }, [liveEvents, region, search]);

  // Currently selected event
  const selectedEvent: FloodEvent =
    liveEvents.find((event) => event.id === selected) ??
    liveEvents[0] ?? {
      id: 0,
      name: "No active flood alerts",
      country: "No current GDACS event",
      region: "Global",
      severity: "safe",
      level: "Not available",
      rainfall: "Not available",
      updated: "—",
      latitude: 0,
      longitude: 0
    };

  // Fetch weather for the selected flood location
  useEffect(() => {
    let active = true;

    async function loadWeather() {
      if (!selectedEvent.id) {
        setWeatherData(null);
        setWeatherStatus("error");
        return;
      }

      setWeatherStatus("loading");
      setWeatherData(null);

      try {
        const data = await fetchWeather(
          selectedEvent.latitude,
          selectedEvent.longitude
        );

        if (!active) return;

        setWeatherData(data);
        setWeatherStatus("success");
      } catch (error) {
        console.error("Weather API error:", error);

        if (!active) return;

        setWeatherData(null);
        setWeatherStatus("error");
      }
    }

    loadWeather();

    return () => {
      active = false;
    };
  }, [selectedEvent.id, selectedEvent.latitude, selectedEvent.longitude]);

  // Historical analytics and search
  
const filteredHistoricalEvents = useMemo(() => {
  const query = appliedHistoricalSearch.toLowerCase().trim();

  const filtered = historicalEvents.filter((event) => {
    const matchesSearch = `${event.name} ${event.country} ${event.alertLevel}`
      .toLowerCase()
      .includes(query);

    const matchesAlert =
      historicalAlertFilter === "All" ||
      event.alertLevel === historicalAlertFilter;

    return matchesSearch && matchesAlert;
  });

  return [...filtered].sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();

    return historicalSort === "Newest"
      ? dateB - dateA
      : dateA - dateB;
  });
  }, [
    historicalEvents,
    appliedHistoricalSearch,
    historicalAlertFilter,
    historicalSort,
  ]);


  const historicalRed = useMemo(
    () => historicalEvents.filter((event) => event.alertLevel === "Red").length,
    [historicalEvents]
  );

  const historicalOrange = useMemo(
    () =>
      historicalEvents.filter((event) => event.alertLevel === "Orange").length,
    [historicalEvents]
  );

  const historicalGreen = useMemo(
    () =>
      historicalEvents.filter((event) => event.alertLevel === "Green").length,
    [historicalEvents]
  );

  // Dynamic dashboard metrics
  const redAlerts = useMemo(
    () => liveEvents.filter((event) => event.severity === "critical").length,
    [liveEvents]
  );

  const orangeAlerts = useMemo(
    () => liveEvents.filter((event) => event.severity === "high").length,
    [liveEvents]
  );

  const watchAlerts = liveEvents.filter(
  (event) => event.severity === "watch"
  ).length;

  const safeAlerts = liveEvents.filter(
  (event) => event.severity === "safe"
  ).length;

  const countriesMonitored = useMemo(
    () => new Set(liveEvents.map((event) => event.country)).size,
    [liveEvents]
  );

  const probability =
    horizon === "6H"
      ? 78
      : horizon === "12H"
      ? 86
      : horizon === "24H"
      ? 91
      : 94;

  const navItems = [
    { name: "Overview", path: "/", icon: Command },
    { name: "Flood intelligence", path: "/flood-intelligence", icon: Waves },
    { name: "Sensor network", path: "/sensor-network", icon: Radio },
    {
      name: "Response operations",
      path: "/response-operations",
      icon: LifeBuoy
    },
    {
      name: "Historical analytics",
      path: "/historical-analytics",
      icon: Activity
    }
  ];

  const currentDate = new Date().toLocaleString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <div className="app-shell">
      {/* SIDEBAR */}
      <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Waves size={22} />
          </div>

          <div>
            <strong>
              Varsha<span>Watch</span>
            </strong>
            <small>GLOBAL INTELLIGENCE</small>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="workspace">
          <div className="workspace-icon">
            <Globe2 size={17} />
          </div>

          <div>
            <b>Global operations</b>
            <small>Worldwide coverage</small>
          </div>

          <ChevronDown size={14} />
        </div>

        <div className="nav-label">COMMAND</div>

        <nav>
          {navItems.map(({ name, path, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${activeNav === name ? "active" : ""}`}
              onClick={() => {
                navigate(path);
                setMobileMenu(false);
              }}
              aria-current={activeNav === name ? "page" : undefined}
            >
              <Icon size={17} />
              <span>{name}</span>

              {name === "Response operations" && (
                <i className="nav-count">3</i>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-divider" />

        <div className="nav-label">MONITORING REGIONS</div>

        <div className="region-list">
          <button onClick={() => setRegion("Asia")}>
            <span className="region-dot asia" />
            Asia Pacific
            <small> </small>
          </button>

          <button onClick={() => setRegion("Europe")}>
            <span className="region-dot europe" />
            Europe
            <small> </small>
          </button>

          <button onClick={() => setRegion("Africa")}>
            <span className="region-dot africa" />
            Africa
            <small> </small>
          </button>

          <button onClick={() => setRegion("North America")}>
            <span className="region-dot america" />
            Americas
            <small> </small>
          </button>

          <button onClick={() => setRegion("South America")}>
            <span className="region-dot south" />
            South America
            <small> </small>
          </button>

          <button onClick={() => setRegion("Oceania")}>
            <span className="region-dot oceania" />
            Oceania
            <small> </small>
          </button>
        </div>

        <div className="sidebar-bottom">
          <div className="system-health">
            <span className="health-pulse" />

            <div>
              <b>
                {feedStatus === "live"
                  ? "GDACS connected"
                  : feedStatus === "loading"
                  ? "Connecting to GDACS"
                  : "Using demo data"}
              </b>

              <small>
                {feedStatus === "live"
                  ? "Flood feed available"
                  : feedStatus === "loading"
                  ? "Fetching flood events"
                  : "Live feed unavailable"}
              </small>
            </div>
          </div>

          <div className="profile">
            <div className="avatar">VW</div>

            <div>
              <b>Operations desk</b>
              <small>Administrator</small>
            </div>

            <MoreHorizontal size={18} />
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        {/* TOPBAR */}
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={20} />
            </button>

            <div className="breadcrumb">
              Command centre
              <span>/</span>
              <b>{activeNav}</b>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="sync-status">
              <span className="health-pulse" />

              <span>
                {feedStatus === "live"
                  ? "GDACS LIVE FEED"
                  : feedStatus === "loading"
                  ? "CONNECTING..."
                  : "DEMO FALLBACK"}
              </span>

              <i />

              <span>
                {feedStatus === "live"
                  ? "Current events"
                  : feedStatus === "loading"
                  ? "Please wait"
                  : "Using local data"}
              </span>
            </div>

            <button
              className="icon-button language-button"
              onClick={() => setLanguage(language === "EN" ? "മലയാളം" : "EN")}
              title="Toggle language"
            >
              <Languages size={16} />
              <span>{language}</span>
            </button>

            <button
              className="icon-button notification-button"
              onClick={() => setShowAlert(true)}
              aria-label="Open notifications"
            >
              <Bell size={17} />
              <i />
            </button>

            <button className="sos-button" onClick={() => setShowAlert(true)}>
              <Siren size={16} />
              Emergency desk
              <span>112</span>
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="page-content">

          
          {/* OVERVIEW PAGE */}
          {activeNav === "Overview" && (
            <>
              {/* PAGE HEADING */}
              <section className="page-heading">
                <div>
                  <div className="eyebrow">
                    <span className="eyebrow-line" />
                    GLOBAL FLOOD MONITORING NETWORK
                  </div>

                  <h1>
                    Global overview

                    <span className="live-tag">
                      <i />
                      {feedStatus === "live"
                        ? "GDACS LIVE"
                        : feedStatus === "loading"
                        ? "LOADING DATA"
                        : "DEMO DATA"}
                    </span>
                  </h1>

                  <p>
                    Worldwide flood activity, alert distribution and
                    real-time situational awareness.
                  </p>
                </div>

                <div className="heading-meta">
                  <div className="date-stamp">{currentDate}</div>

                  <button
                    className="export-button"
                    onClick={() => window.print()}
                  >
                    <Download size={15} />
                    Export report
                  </button>
                </div>
              </section>

              {/* GLOBAL METRICS */}
              <section className="metrics-grid">
                <Metric
                  icon={<Globe2 />}
                  label="COUNTRIES AFFECTED"
                  value={String(countriesMonitored)}
                  unit="countries"
                  trend="Based on GDACS events"
                />

                <Metric
                  icon={<Waves />}
                  label="ACTIVE FLOOD EVENTS"
                  value={String(liveEvents.length)}
                  unit="events"
                  trend="Current GDACS records"
                />

                <Metric
                  icon={<AlertOctagon />}
                  label="CRITICAL ALERTS"
                  value={String(redAlerts)}
                  unit="events"
                  trend="GDACS Red"
                  alert={redAlerts > 0}
                />

                <Metric
                  icon={<AlertTriangle />}
                  label="HIGH ALERTS"
                  value={String(orangeAlerts)}
                  unit="events"
                  trend="GDACS Orange"
                  alert={orangeAlerts > 0}
                />
              </section>

              {/* MAIN OVERVIEW GRID */}
              <section className="overview-lower-grid">

                {/* GLOBAL FLOOD MAP */}
                <div className="panel overview-map-panel">
                  <div className="panel-heading">
                    <div>
                      <b>Worldwide flood activity</b>
                      <small>
                        Global GDACS flood event locations and alert levels
                      </small>
                    </div>

                    <span className="feed-count">
                      {filteredEvents.length} EVENTS
                    </span>
                  </div>

                  <div className="overview-map-container">
                    <WorldMap
                      events={filteredEvents}
                      selected={selected}
                      onSelect={setSelected}
                    />
                  </div>

                  <div className="overview-map-footer">
                    <span>
                      <i className="overview-legend-dot critical-dot" />
                      Critical
                    </span>

                    <span>
                      <i className="overview-legend-dot high-dot" />
                      High
                    </span>

                    <span>
                      <i className="overview-legend-dot watch-dot" />
                      Watch
                    </span>

                    <span>
                      <i className="overview-legend-dot safe-dot" />
                      Safe
                    </span>

                    <button
                      className="overview-link"
                      onClick={() => navigate("/flood-intelligence")}
                    >
                      Full flood intelligence →
                    </button>
                  </div>
                </div>

                {/* RIGHT SIDE PANELS */}
                <div className="overview-side-column">

                  {/* ALERT DISTRIBUTION */}
                  <div className="panel overview-side-panel">
                    <div className="panel-heading">
                      <div>
                        <b>Alert distribution</b>
                        <small>Current GDACS event severity</small>
                      </div>
                    </div>


                    <div className="overview-distribution">
                      <div className="overview-level-row">
                        <div>
                          <span className="overview-level-name">
                            <i className="overview-legend-dot critical-dot" />
                            Critical
                          </span>
                          <strong>{redAlerts}</strong>
                        </div>

                        <div className="overview-level-track">
                          <div
                            className="overview-level-fill critical-fill"
                            style={{
                              width: `${
                                liveEvents.length
                                  ? (redAlerts / liveEvents.length) * 100
                                  : 0
                              }%`
                            }}
                          />
                        </div>
                      </div>

                      <div className="overview-level-row">
                        <div>
                          <span className="overview-level-name">
                            <i className="overview-legend-dot high-dot" />
                            High
                          </span>
                          <strong>{orangeAlerts}</strong>
                        </div>

                        <div className="overview-level-track">
                          <div
                            className="overview-level-fill high-fill"
                            style={{
                              width: `${
                                liveEvents.length
                                  ? (orangeAlerts / liveEvents.length) * 100
                                  : 0
                              }%`
                            }}
                          />
                        </div>
                      </div>

                      <div className="overview-level-row">
                        <div>
                          <span className="overview-level-name">
                            <i className="overview-legend-dot watch-dot" />
                            Watch
                          </span>
                          <strong>{watchAlerts}</strong>
                        </div>

                        <div className="overview-level-track">
                          <div
                            className="overview-level-fill watch-fill"
                            style={{
                              width: `${
                                liveEvents.length
                                  ? (watchAlerts / liveEvents.length) * 100
                                  : 0
                              }%`
                            }}
                          />
                        </div>
                      </div>

                      <div className="overview-level-row">
                        <div>
                          <span className="overview-level-name">
                            <i className="overview-legend-dot safe-dot" />
                            Low
                          </span>
                          <strong>{safeAlerts}</strong>
                        </div>

                        <div className="overview-level-track">
                          <div
                            className="overview-level-fill safe-fill"
                            style={{
                              width: `${
                                liveEvents.length
                                  ? (safeAlerts / liveEvents.length) * 100
                                  : 0
                              }%`
                            }}
                          />
                        </div>
                      </div>

                    </div>


                    <div className="overview-total">
                      <span>Total monitored events</span>
                      <strong>{liveEvents.length}</strong>
                    </div>
                  </div>

                  {/* DATA SOURCE STATUS */}
                  <div className="panel overview-side-panel">
                    <div className="panel-heading">
                      <div>
                        <b>Data source status</b>
                        <small>GDACS connection status</small>
                      </div>
                    </div>

                    <div className="overview-source-row">
                      <div className="overview-source-icon">
                        <Globe2 size={17} />
                      </div>

                      <div>
                        <strong>GDACS</strong>
                        <small>Global Disaster Alert System</small>
                      </div>

                      <span
                        className={`overview-source-status ${
                          feedStatus === "live"
                            ? "source-live"
                            : feedStatus === "loading"
                            ? "source-loading"
                            : "source-demo"
                        }`}
                      >
                        {feedStatus === "live"
                          ? "LIVE"
                          : feedStatus === "loading"
                          ? "LOADING"
                          : "DEMO"}
                      </span>
                    </div>

                    <p className="overview-source-note">
                      {feedStatus === "live"
                        ? "Live flood event data is available."
                        : feedStatus === "loading"
                        ? "Waiting for the GDACS event feed."
                        : "Displaying fallback demonstration data."}
                    </p>
                  </div>
                </div>
              </section>

              {/* PRIORITY EVENTS */}
              <section className="panel overview-priority-panel">
                <div className="panel-heading">
                  <div>
                    <b>Priority flood events</b>
                    <small>
                      Highest severity events from the current GDACS feed
                    </small>
                  </div>

                  <button
                    className="overview-link"
                    onClick={() => navigate("/flood-intelligence")}
                  >
                    View all events →
                  </button>
                </div>

                {liveEvents.length === 0 ? (
                  <div className="empty-state">
                    {feedStatus === "loading"
                      ? "Loading flood events..."
                      : "No flood events are currently available."}
                  </div>
                ) : (
                  <div className="overview-event-list">
                    {[...liveEvents]
                      .sort((a, b) => {
                        const priority = (severity: string) =>
                          severity === "critical"
                            ? 0
                            : severity === "high"
                            ? 1
                            : 2;

                        return priority(a.severity) - priority(b.severity);
                      })
                      .slice(0, 5)
                      .map((event, index) => (
                        <button
                          className="overview-event-row"
                          key={`${event.country}-${index}`}
                          onClick={() => {
                            setSelected(event.id);
                            navigate("/flood-intelligence");
                          }}
                        >
                          <div className="overview-event-number">
                            {String(index + 1).padStart(2, "0")}
                          </div>

                          <div className="overview-event-country">
                            <strong>{event.country}</strong>
                            <small>GDACS flood event</small>
                          </div>

                          <span
                            className={`severity-pill ${event.severity}`}
                          >
                            {String(event.severity).toUpperCase()}
                          </span>
                        </button>
                      ))}
                  </div>
                )}
              </section>

              {/* QUICK NAVIGATION */}
              <section className="overview-quick-actions">
                <button
                  onClick={() => navigate("/flood-intelligence")}
                >
                  <Waves size={18} />
                  <span>
                    <strong>Flood intelligence</strong>
                    <small>Explore global flood events</small>
                  </span>
                  <span className="overview-action-arrow">→</span>
                </button>

                <button
                  onClick={() => navigate("/sensor-network")}
                >
                  <Radio size={18} />
                  <span>
                    <strong>Sensor network</strong>
                    <small>Explore environmental monitoring</small>
                  </span>
                  <span className="overview-action-arrow">→</span>
                </button>

                <button
                  onClick={() => navigate("/response-operations")}
                >
                  <LifeBuoy size={18} />
                  <span>
                    <strong>Response operations</strong>
                    <small>Explore response tools</small>
                  </span>
                  <span className="overview-action-arrow">→</span>
                </button>

                <button
                  onClick={() => navigate("/historical-analytics")}
                >
                  <Activity size={18} />
                  <span>
                    <strong>Historical analytics</strong>
                    <small>Explore historical records</small>
                  </span>
                  <span className="overview-action-arrow">→</span>
                </button>
              </section>
            </>
          )}

          {/* FLOOD INTELLIGENCE PAGE */}
          {activeNav === "Flood intelligence" && (
            <>
              {/* MAP SECTION */}
              <section className="section-row">
                <div className="section-title">
                  <div>
                    <span className="section-index">01</span>
                    <h2>Global situation map</h2>
                  </div>

                  <span className="subtle-label">GEOSPATIAL OVERVIEW</span>
                </div>

                <div className="map-filters">
                  <label className="search-box">
                    <Search size={14} />

                    <input
                      placeholder="Search region or basin..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />

                    {search && (
                      <button onClick={() => setSearch("")}>
                        <X size={13} />
                      </button>
                    )}
                  </label>

                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    aria-label="Filter region"
                  >
                    <option>All regions</option>
                    <option>Asia</option>
                    <option>Europe</option>
                    <option>Africa</option>
                    <option>North America</option>
                    <option>South America</option>
                    <option>Oceania</option>
                    <option>Other</option>
                  </select>
                </div>
              </section>

              {/* MAP AND EVENT FEED */}
              <div className="overview-grid">
                <div className="panel map-panel">
                  <div className="panel-heading">
                    <div>
                      <b>Worldwide flood activity</b>
                      <small>
                        GDACS flood event locations and alert levels
                      </small>
                    </div>

                    <button className="panel-menu">
                      <MoreHorizontal size={18} />
                    </button>
                  </div>

                  <WorldMap
                    events={filteredEvents}
                    selected={selected}
                    onSelect={setSelected}
                  />
                </div>

                {/* EVENT FEED */}
                <div className="panel event-panel">
                  <div className="panel-heading">
                    <div>
                      <b>Priority event feed</b>
                      <small>Ranked by GDACS alert level</small>
                    </div>

                    <span className="feed-count">
                      {filteredEvents.length.toString().padStart(2, "0")} EVENTS
                    </span>
                  </div>

                  <div className="event-list">
                    {filteredEvents.length ? (
                      [...filteredEvents]
                        .sort(
                          (a, b) =>
                            ["critical", "high", "watch", "safe"].indexOf(
                              a.severity
                            ) -
                            ["critical", "high", "watch", "safe"].indexOf(
                              b.severity
                            )
                        )
                        .map((event) => (
                          <button
                            key={event.id}
                            className={`event-item ${
                              selected === event.id ? "selected" : ""
                            }`}
                            onClick={() => setSelected(event.id)}
                          >
                            <span
                              className={`severity-bar ${event.severity}`}
                            />

                            <span className="event-copy">
                              <b>{event.name}</b>

                              <small>{event.country}</small>

                              <span className="event-reading">
                                <span>{event.updated}</span>
                                <i>·</i>
                                {event.region}
                              </span>
                            </span>

                            <span
                              className={`severity-pill ${event.severity}`}
                            >
                              {severityLabel[event.severity]}
                            </span>
                          </button>
                        ))
                    ) : (
                      <div className="empty-state">
                        No matching flood events found.
                      </div>
                    )}
                  </div>

                  <button
                    className="view-all"
                    onClick={() => {
                      setRegion("All regions");
                      setSearch("");
                    }}
                  >
                    View all monitored events
                    <span>→</span>
                  </button>
                </div>
              </div>

              {/* SELECTED BASIN */}
              <section className="section-row lower-section">
                <div className="section-title">
                  <div>
                    <span className="section-index">02</span>
                    <h2>Selected basin intelligence</h2>
                  </div>

                  <span className={`severity-pill ${selectedEvent.severity}`}>
                    {severityLabel[selectedEvent.severity]} alert
                  </span>
                </div>
              </section>

              <div className="intelligence-grid">
                {/* BASIN DETAILS */}
                <div className="panel basin-panel">
                  <div className="panel-heading">
                    <div>
                      <b>{selectedEvent.name}</b>

                      <small>
                        <MapPinned size={12} />
                        {selectedEvent.country}
                      </small>
                    </div>

                    <span className="mono-id">
                      EVENT-{String(selectedEvent.id).padStart(4, "0")}
                    </span>
                  </div>

                  {/* BASIN INFORMATION CARDS */}
                  <div className="basin-stat">
                    <small>RIVER DISCHARGE</small>

                    <strong className="updated-value">
                      {selectedEvent.riverDischarge
                        ? `${selectedEvent.riverDischarge.value.toFixed(2)} m³/s`
                        : "Unavailable"}
                    </strong>

                    <span>
                      {selectedEvent.riverDischarge
                        ? `Model date: ${selectedEvent.riverDischarge.modelDate}`
                        : "No river data available"}
                    </span>

                    {selectedEvent.riverDischarge && (
                      <span>
                        Source: {selectedEvent.riverDischarge.source}
                      </span>
                    )}
                  </div>

                  <div className="basin-stat">
                    <small>24HR ACCUMULATED RAINFALL</small>

                    <strong className="updated-value">
                      {weatherStatus === "loading"
                        ? "Loading..."
                        : weatherData
                        ? `${weatherData.rainfall.toFixed(2)} mm`
                        : "Unavailable"}
                    </strong>

                    <span>
                      3-hour total:{" "}
                      {weatherStatus === "success" && weatherData
                        ? `${weatherData.rainfall3h.toFixed(2)} mm`
                        : weatherStatus === "loading"
                        ? "Loading..."
                        : "Unavailable"}
                    </span>
                  </div>

                  <div className="basin-note">
                    <ShieldCheck size={15} />

                    <span>
                      Flood alert information from GDACS. Water-level and
                      rainfall measurements are not included in this feed.
                    </span>
                  </div>
                </div>

                {/* AI FORECAST DEMO */}
                <div className="panel forecast-panel">
                  <div className="panel-heading">
                    <div>
                      <b>AI inundation outlook</b>

                      <small>
                        Illustrative model output · {selectedEvent.region}
                      </small>
                    </div>

                    <span className="model-tag">
                      <Zap size={12} />
                      MODEL DEMO
                    </span>
                  </div>

                  <div className="horizon-tabs">
                    {["6H", "12H", "24H"].map((h) => (
                      <button
                        key={h}
                        className={horizon === h ? "active" : ""}
                        onClick={() => setHorizon(h)}
                      >
                        {h}
                      </button>
                    ))}
                  </div>

                  <div className="probability-row">
                    <div>
                      <strong>
                        {probability}
                        <small>%</small>
                      </strong>

                      <span>Inundation probability</span>
                    </div>

                    <div className="confidence">
                      <span>MODEL CONFIDENCE</span>
                      <b>0.84</b>
                      <small>Illustrative score</small>
                    </div>
                  </div>

                  <div className="probability-track">
                    <i style={{ width: `${probability}%` }} />
                  </div>

                  <div className="forecast-foot">
                    <span>
                      <Wind size={13} />
                      Forecast horizon: {horizon}
                    </span>

                    <span>Not an operational warning</span>
                  </div>
                </div>

                {/* RAINFALL DEMO */}
                <div className="panel rainfall-panel">
                  <div className="panel-heading">
                    <div>
                      <b>Rainfall accumulation</b>
                      <small>Illustrative demo data · mm / 3h</small>
                    </div>

                    <span className="chart-unit">MM</span>
                  </div>

                  <div className="rain-chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={rainfall}
                        margin={{
                          top: 8,
                          right: 2,
                          left: -24,
                          bottom: 0
                        }}
                      >
                        <defs>
                          <linearGradient
                            id="rainFill"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#42a5f5"
                              stopOpacity={0.32}
                            />

                            <stop
                              offset="100%"
                              stopColor="#42a5f5"
                              stopOpacity={0.01}
                            />
                          </linearGradient>
                        </defs>

                        <CartesianGrid
                          stroke="rgba(255,255,255,.07)"
                          vertical={false}
                          strokeDasharray="3 5"
                        />

                        <XAxis
                          dataKey="time"
                          tick={{
                            fill: "#748394",
                            fontSize: 10,
                            fontFamily: "DM Mono"
                          }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <YAxis
                          tick={{
                            fill: "#748394",
                            fontSize: 10,
                            fontFamily: "DM Mono"
                          }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <Tooltip
                          contentStyle={{
                            background: "#121c27",
                            border: "1px solid #293746",
                            borderRadius: 8,
                            color: "#e9f0f7",
                            fontSize: 12
                          }}
                        />

                        <Area
                          type="monotone"
                          dataKey="forecast"
                          stroke="#58a6ff"
                          strokeWidth={2}
                          fill="url(#rainFill)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* SENSOR NETWORK PAGE */}
          {activeNav === "Sensor network" && (
            <>
              {/* LIVE WEATHER CONDITIONS */}
              <section className="section-row lower-section">
                <div className="section-title">
                  <div>
                    <span className="section-index">03</span>
                    <h2>Live weather conditions</h2>
                  </div>

                  <span className="subtle-label">
                    OPEN-METEO WEATHER DATA
                  </span>
                </div>
              </section>

              <div className="sensor-grid">
                {/* TEMPERATURE */}
                <div className="panel sensor-card">
                  <div className="sensor-top">
                    <span className="sensor-icon">
                      <Activity />
                    </span>

                    <span className="sensor-status">
                      <i />
                      {weatherStatus === "success"
                        ? "LIVE"
                        : weatherStatus.toUpperCase()}
                    </span>
                  </div>

                  <small>TEMPERATURE</small>

                  <strong>
                    {weatherData
                      ? `${weatherData.temperature.toFixed(1)}`
                      : "--"}
                    <em>°C</em>
                  </strong>

                  <div className="sensor-footer">
                    <span>2 METRE AIR</span>
                    <span>Open-Meteo</span>
                  </div>
                </div>

                {/* HUMIDITY */}
                <div className="panel sensor-card">
                  <div className="sensor-top">
                    <span className="sensor-icon">
                      <Waves />
                    </span>

                    <span className="sensor-status">
                      <i />
                      {weatherStatus === "success"
                        ? "LIVE"
                        : weatherStatus.toUpperCase()}
                    </span>
                  </div>

                  <small>RELATIVE HUMIDITY</small>

                  <strong>
                    {weatherData ? weatherData.humidity : "--"}
                    <em>%</em>
                  </strong>

                  <div className="sensor-footer">
                    <span>MOISTURE LEVEL</span>
                    <span>Open-Meteo</span>
                  </div>
                </div>

                {/* WIND SPEED */}
                <div className="panel sensor-card">
                  <div className="sensor-top">
                    <span className="sensor-icon">
                      <Wind />
                    </span>

                    <span className="sensor-status">
                      <i />
                      {weatherStatus === "success"
                        ? "LIVE"
                        : weatherStatus.toUpperCase()}
                    </span>
                  </div>

                  <small>WIND SPEED</small>

                  <strong>
                    {weatherData ? weatherData.windSpeed.toFixed(1) : "--"}
                    <em>km/h</em>
                  </strong>

                  <div className="sensor-footer">
                    <span>10 METRE HEIGHT</span>
                    <span>Open-Meteo</span>
                  </div>
                </div>

                {/* PRECIPITATION PROBABILITY */}
                <div className="panel sensor-card">
                  <div className="sensor-top">
                    <span className="sensor-icon">
                      <CloudRain />
                    </span>

                    <span className="sensor-status">
                      <i />
                      {weatherStatus === "success"
                        ? "LIVE"
                        : weatherStatus.toUpperCase()}
                    </span>
                  </div>

                  <small>PRECIPITATION PROBABILITY</small>

                  <strong>
                    {weatherData
                      ? weatherData.precipitationProbability
                      : "--"}
                    <em>%</em>
                  </strong>

                  <div className="sensor-footer">
                    <span>HOURLY PROBABILITY</span>
                    <span>Open-Meteo</span>
                  </div>
                </div>
              </div>

              <div className="sensor-panels-grid">
                {/* GLOBAL FLOOD EVENT COVERAGE */}
                <div className="panel sensor-map-panel">
                  <div className="panel-heading">
                    <div>
                      <b>Global flood event coverage</b>
                      <small>Live GDACS event locations</small>
                    </div>

                    <span className="model-tag">
                      {feedStatus === "live"
                        ? "LIVE GDACS"
                        : feedStatus === "demo"
                        ? "DEMO DATA"
                        : "LOADING"}
                    </span>
                  </div>

                  <WorldMap
                    events={liveEvents}
                    selected={selected}
                    onSelect={setSelected}
                  />

                  <div className="sensor-chart-footer">
                    <span>GDACS FLOOD EVENT COORDINATES</span>
                    <span>{liveEvents.length} EVENTS</span>
                  </div>
                </div>

                {/* DATA SOURCE HEALTH */}
                <div className="panel sensor-health-panel">
                  <div className="panel-heading">
                    <div>
                      <b>Data source health</b>
                      <small>External API connection status</small>
                    </div>

                    <span className="model-tag">SYSTEM STATUS</span>
                  </div>

                  <div className="sensor-health-list">

                    {/* GDACS */}
                    <div className="sensor-health-item">
                      <div className="sensor-health-info">
                        <span className="sensor-health-icon">
                          <Globe2 />
                        </span>

                        <div>
                          <b>GDACS Flood Feed</b>
                          <small>Global flood event information</small>
                        </div>
                      </div>

                      <span
                        className={`sensor-health-status ${
                          feedStatus === "live"
                            ? "health-live"
                            : feedStatus === "demo"
                            ? "health-demo"
                            : "health-loading"
                        }`}
                      >
                        <i />
                        {feedStatus === "live"
                          ? "LIVE"
                          : feedStatus === "demo"
                          ? "DEMO FALLBACK"
                          : "LOADING"}
                      </span>
                    </div>

                    {/* OPEN-METEO */}
                    <div className="sensor-health-item">
                      <div className="sensor-health-info">
                        <span className="sensor-health-icon">
                          <CloudRain />
                        </span>

                        <div>
                          <b>Open-Meteo Weather API</b>
                          <small>Temperature, rainfall and humidity</small>
                        </div>
                      </div>

                      <span
                        className={`sensor-health-status ${
                          weatherStatus === "success"
                            ? "health-live"
                            : weatherStatus === "error"
                            ? "health-error"
                            : "health-loading"
                        }`}
                      >
                        <i />
                        {weatherStatus === "success"
                          ? "CONNECTED"
                          : weatherStatus === "error"
                          ? "ERROR"
                          : "LOADING"}
                      </span>
                    </div>

                  </div>

                  <div className="sensor-chart-footer">
                    <span>API HEALTH MONITOR</span>
                    <span>STATUS BASED ON FETCH RESULTS</span>
                  </div>
                </div>

                {/* HOURLY RAINFALL TREND */}
                <div className="panel sensor-rainfall-panel">
                  <div className="panel-heading">
                    <div>
                      <b>Hourly rainfall trend</b>
                      <small>
                        Open-Meteo · {selectedEvent.name}
                      </small>
                    </div>

                    <span className="model-tag">
                      {weatherStatus === "success" ? "LIVE DATA" : "NO DATA"}
                    </span>
                  </div>

                  {weatherData && weatherData.hourlyRainfall.length > 0 ? (
                    <div className="sensor-rainfall-chart">
                      <ResponsiveContainer width="100%" height={260}>
                        <AreaChart data={weatherData.hourlyRainfall}>
                          <defs>
                            <linearGradient
                              id="sensorRainGradient"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="0%"
                                stopColor="#38bdf8"
                                stopOpacity={0.35}
                              />
                              <stop
                                offset="100%"
                                stopColor="#38bdf8"
                                stopOpacity={0.02}
                              />
                            </linearGradient>
                          </defs>

                          <CartesianGrid
                            stroke="#263548"
                            strokeDasharray="3 3"
                            vertical={false}
                          />

                          <XAxis
                            dataKey="time"
                            tickFormatter={(value) => value.slice(11, 16)}
                            stroke="#8494a7"
                            tick={{ fontSize: 11 }}
                            minTickGap={25}
                          />

                          <YAxis
                            stroke="#8494a7"
                            tick={{ fontSize: 11 }}
                            unit=" mm"
                          />

                          <Tooltip
                            contentStyle={{
                              background: "#101d2c",
                              border: "1px solid #30445b",
                              borderRadius: "8px",
                              color: "#ffffff"
                            }}
                            labelFormatter={(value) =>
                              new Date(value).toLocaleString()
                            }
                            formatter={(value) => [
                              `${Number(value).toFixed(2)} mm`,
                              "Rainfall"
                            ]}
                          />

                          <Area
                            type="monotone"
                            dataKey="rainfall"
                            stroke="#38bdf8"
                            strokeWidth={2}
                            fill="url(#sensorRainGradient)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="sensor-chart-empty">
                      {weatherStatus === "loading"
                        ? "Loading hourly rainfall data..."
                        : "Hourly rainfall data unavailable."}
                    </div>
                  )}

                  <div className="sensor-chart-footer">
                    <span>HOURLY PRECIPITATION</span>
                    <span>UNIT: MM</span>
                  </div>
                </div>

              </div>
            </>
          )}

          {/* HISTORICAL ANALYTICS PAGE */}
          {activeNav === "Historical analytics" && (
            <>
              {/* HISTORICAL FLOOD ANALYTICS */}
              <section
                className="section-row lower-section"
                id="historical-analytics"
              >
                <div className="section-title">
                  <div>
                    <span className="section-index">04</span>
                    <h2>Historical flood analytics</h2>
                  </div>

                  <span className="subtle-label">
                    GDACS HISTORICAL RECORDS
                  </span>
                </div>

                <div className="map-filters">
                  <select
                    value={historicalYear}
                    onChange={(e) =>
                      setHistoricalYear(Number(e.target.value))
                    }
                    aria-label="Select historical year"
                  >
                    {Array.from(
                      { length: new Date().getFullYear() - 2014 },
                      (_, index) => new Date().getFullYear() - index
                    ).map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
              </section>

              {/* HISTORICAL SUMMARY */}
              <section className="metrics-grid">
                <Metric
                  icon={<Waves />}
                  label="TOTAL FLOOD EVENTS"
                  value={
                    historicalStatus === "success"
                      ? String(historicalEvents.length)
                      : "--"
                  }
                  unit="events"
                  trend={`${historicalYear} records`}
                />

                <Metric
                  icon={<AlertOctagon />}
                  label="RED ALERTS"
                  value={
                    historicalStatus === "success"
                      ? String(historicalRed)
                      : "--"
                  }
                  unit="events"
                  trend="GDACS Red"
                  alert={historicalRed > 0}
                />

                <Metric
                  icon={<AlertTriangle />}
                  label="ORANGE ALERTS"
                  value={
                    historicalStatus === "success"
                      ? String(historicalOrange)
                      : "--"
                  }
                  unit="events"
                  trend="GDACS Orange"
                  alert={historicalOrange > 0}
                />

                <Metric
                  icon={<Activity />}
                  label="GREEN ALERTS"
                  value={
                    historicalStatus === "success"
                      ? String(historicalGreen)
                      : "--"
                  }
                  unit="events"
                  trend="GDACS Green"
                />
              </section>

              {/* HISTORICAL EVENT RECORDS */}
              <div className="panel historical-panel">
                <div className="panel-heading historical-heading">
                  <div>
                    <b>Historical flood event records</b>
                    <small>
                      Flood events recorded by GDACS during {historicalYear}
                    </small>
                  </div>

                  
                  <div className="historical-search">
                    <input
                      type="text"
                      placeholder="Search event or country..."
                      value={historicalSearch}
                      onChange={(e) => {
                        setHistoricalSearch(e.target.value);
                        setAppliedHistoricalSearch(e.target.value);
                      }}
                    />

                    <select
                      value={historicalAlertFilter}
                      onChange={(e) => setHistoricalAlertFilter(e.target.value)}
                      aria-label="Filter by alert level"
                    >
                      <option value="All">All alerts</option>
                      <option value="Red">Red alerts</option>
                      <option value="Orange">Orange alerts</option>
                      <option value="Green">Green alerts</option>
                    </select>

                    <select
                      value={historicalSort}
                      onChange={(e) => setHistoricalSort(e.target.value)}
                      aria-label="Sort historical records"
                    >
                      <option value="Newest">Newest first</option>
                      <option value="Oldest">Oldest first</option>
                    </select>
                  </div>


                  <span className="feed-count">
                    {historicalStatus === "success"
                      ? `${filteredHistoricalEvents.length} EVENTS`
                      : historicalStatus.toUpperCase()}
                  </span>
                </div>

                {historicalStatus === "loading" ? (
                  <div className="empty-state">
                    Loading historical flood records...
                  </div>
                ) : historicalStatus === "error" ? (
                  <div className="empty-state">
                    Unable to retrieve historical GDACS records. Please try
                    selecting the year again.
                  </div>
                ) : filteredHistoricalEvents.length === 0 ? (
                  <div className="empty-state">
                    No matching historical flood records found.
                  </div>
                ) : (
                  <div className="historical-table-wrapper">
                    <table className="historical-table">
                      <thead>
                        <tr>
                          <th>EVENT</th>
                          <th>COUNTRY</th>
                          <th>DATE</th>
                          <th>ALERT LEVEL</th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredHistoricalEvents.map((event) => (
                          <tr key={event.id}>
                            <td>{event.name}</td>

                            <td>{event.country}</td>

                            <td>
                              {event.date
                                ? new Date(event.date).toLocaleDateString(
                                    "en-IN"
                                  )
                                : "Unavailable"}
                            </td>

                            <td>
                              <span
                                className={`severity-pill ${
                                  event.alertLevel === "Red"
                                    ? "critical"
                                    : event.alertLevel === "Orange"
                                    ? "high"
                                    : "safe"
                                }`}
                              >
                                {event.alertLevel}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          
{/* RESPONSE OPERATIONS PAGE */}
{activeNav === "Response operations" && (
  <>
    {/* PAGE HEADING */}
    <section className="page-heading response-heading">
      <div>
        <div className="eyebrow">
          <span className="eyebrow-line" />
          EMERGENCY MANAGEMENT CENTRE
        </div>

        <h1>
          Response operations
          <span className="live-tag">
            <i />
            SIMULATION
          </span>
        </h1>

        <p>
          Monitor flood incidents, review response priorities and
          simulate emergency coordination workflows.
        </p>
      </div>

      <div className="heading-meta">
        <div className="date-stamp">{currentDate}</div>
      </div>
    </section>

          {/* RESPONSE SIMULATION BANNER */}
          <section className="response-banner">
            <div className="response-icon">
              <AlertOctagon size={22} />
            </div>

            <div className="response-copy">
              <b>Emergency response simulation</b>
              <span>
                Test the response workflow without contacting real responders
                or broadcasting messages.
              </span>
            </div>

            <div className="response-actions">
              <button
                className="secondary-action"
                onClick={() => setAcknowledged(!acknowledged)}
              >
                {acknowledged ? (
                  <Check size={15} />
                ) : (
                  <ShieldCheck size={15} />
                )}

                {acknowledged ? "Acknowledged" : "Acknowledge"}
              </button>

              <button
                className="trigger-action"
                onClick={() => setBroadcasted(true)}
              >
                <Siren size={15} />
                Trigger test alert
              </button>
            </div>

            {broadcasted && (
              <div className="toast">
                <Check size={15} />
                Test alert logged locally. No message was sent.
              </div>
            )}
          </section>

          {/* OPERATIONAL METRICS */}
          <section className="metrics-grid response-metrics">
            <Metric
              icon={<Globe2 />}
              label="MONITORED EVENTS"
              value={String(liveEvents.length)}
              unit="events"
              trend="Current GDACS feed"
            />

            <Metric
              icon={<AlertOctagon />}
              label="CRITICAL INCIDENTS"
              value={String(redAlerts)}
              unit="events"
              trend="GDACS Red"
              alert={redAlerts > 0}
            />

            <Metric
              icon={<AlertTriangle />}
              label="HIGH PRIORITY"
              value={String(orangeAlerts)}
              unit="events"
              trend="GDACS Orange"
              alert={orangeAlerts > 0}
            />

            <Metric
              icon={<ShieldCheck />}
              label="ACKNOWLEDGEMENT"
              value={acknowledged ? "YES" : "NO"}
              unit="status"
              trend={acknowledged ? "Workflow acknowledged" : "Awaiting action"}
            />
          </section>

          {/* MAIN RESPONSE GRID */}
          <section className="response-main-grid">

            {/* PRIORITY INCIDENT QUEUE */}
            <div className="panel response-incident-panel">
              <div className="panel-heading">
                <div>
                  <b>Priority incident queue</b>
                  <small>Current flood events ranked by GDACS severity</small>
                </div>

                <span className="feed-count">
                  {liveEvents.length} INCIDENTS
                </span>
              </div>

              {liveEvents.length === 0 ? (
                <div className="empty-state">
                  {feedStatus === "loading"
                    ? "Loading current incidents..."
                    : "No current flood incidents available."}
                </div>
              ) : (
                <div className="response-incident-list">
                  {[...liveEvents]
                    .sort((a, b) => {
                      const priority: Record<Severity, number> = {
                        critical: 0,
                        high: 1,
                        watch: 2,
                        safe: 3
                      };

                      return priority[a.severity] - priority[b.severity];
                    })
                    .slice(0, 6)
                    .map((event) => (
                      <div className="response-incident-row" key={event.id}>
                        <div className={`response-incident-indicator ${event.severity}`} />

                        <div className="response-incident-info">
                          <strong>{event.name}</strong>
                          <small>
                            {event.country} · {event.region}
                          </small>
                          <small>Updated: {event.updated}</small>
                        </div>

                        <span className={`severity-pill ${event.severity}`}>
                          {severityLabel[event.severity]}
                        </span>

                        <button
                          className="response-review-button"
                          onClick={() => {
                            setSelected(event.id);
                            navigate("/flood-intelligence");
                          }}
                        >
                          Review →
                        </button>
                      </div>
                    ))}
                </div>
              )}

              <div className="response-panel-footer">
                <span>Source: Global Disaster Alert and Coordination System</span>

                <button
                  className="overview-link"
                  onClick={() => navigate("/flood-intelligence")}
                >
                  Open intelligence →
                </button>
              </div>
            </div>

           
          {/* RESPONSE RESOURCE STATUS */}
          <div className="panel response-resource-panel">
            <div className="panel-heading">
              <div>
                <b>Response resource status</b>
                <small>Illustrative resource allocation</small>
              </div>
              <span className="model-tag">DEMO</span>
            </div>

            {[
              {
                label: "Rescue teams",
                icon: <LifeBuoy size={16} />,
                value: 72,
                note: "Illustrative deployment capacity",
              },
              {
                label: "Communication units",
                icon: <Radio size={16} />,
                value: 85,
                note: "Illustrative availability",
              },
              {
                label: "Relief supplies",
                icon: <ShieldCheck size={16} />,
                value: 61,
                note: "Illustrative stock readiness",
              },
            ].map((item) => (
              <div className="response-resource-item" key={item.label}>
                <div className="response-resource-heading">
                  <span>
                    {item.icon}
                    {item.label}
                  </span>
                  <strong>{item.value}%</strong>
                </div>

                <div className="response-resource-track">
                  <i style={{ width: `${item.value}%` }} />
                </div>

                <small>{item.note}</small>
              </div>
            ))}

            <div className="response-resource-note">
              <AlertTriangle size={14} />
              Resource figures are demonstration values, not verified field data.
            </div>
          </div>
          </section>

        
           
          {/* RESPONSE ACTIVITY */}
          <section className="panel response-activity-panel">
            <div className="panel-heading">
              <div>
                <b>Response activity log</b>
                <small>Local simulation workflow status</small>
              </div>

              <span className="model-tag">LOCAL SESSION</span>
            </div>

            <div className="response-timeline">
              <div className="response-timeline-item">
                <span className="response-timeline-icon">
                  <Globe2 size={15} />
                </span>
                <div>
                  <strong>GDACS event feed checked</strong>
                  <small>
                    {feedStatus === "live"
                      ? "Current event data retrieved successfully."
                      : feedStatus === "loading"
                      ? "Waiting for the event feed."
                      : "Fallback demonstration data is active."}
                  </small>
                </div>
                <span className="response-timeline-status">
                  {feedStatus === "live"
                    ? "LIVE"
                    : feedStatus === "loading"
                    ? "WAITING"
                    : "DEMO"}
                </span>
              </div>

              <div className="response-timeline-item">
                <span className="response-timeline-icon">
                  <ShieldCheck size={15} />
                </span>
                <div>
                  <strong>Incident acknowledgement</strong>
                  <small>
                    {acknowledged
                      ? "The local simulation has been acknowledged."
                      : "Awaiting acknowledgement in the simulation."}
                  </small>
                </div>
                <span className="response-timeline-status">
                  {acknowledged ? "DONE" : "PENDING"}
                </span>
              </div>

              <div className="response-timeline-item">
                <span className="response-timeline-icon">
                  <Siren size={15} />
                </span>
                <div>
                  <strong>Emergency test alert</strong>
                  <small>
                    {broadcasted
                      ? "Test alert recorded locally. No external message sent."
                      : "No test alert has been triggered."}
                  </small>
                </div>
                <span className="response-timeline-status">
                  {broadcasted ? "LOGGED" : "NOT RUN"}
                </span>
              </div>
            </div>
          </section>

          {/* OPERATIONAL DISCLAIMER */}
          <div className="response-disclaimer">
            <ShieldCheck size={16} />
            <div>
              <strong>Demonstration environment</strong>
              <p>
                This page is a portfolio simulation. Resource allocation,
                acknowledgement and test-alert actions are local UI states.
                They do not dispatch emergency services, send notifications
                or represent verified operational capacity.
              </p>
            </div>
          </div>
        </>
      )}
                </div>
        </main>
      </div>
    );
}

// METRIC CARD
function Metric({
  icon,
  label,
  value,
  unit,
  trend,
  trendUp,
  alert
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  unit: string;
  trend: string;
  trendUp?: boolean;
  alert?: boolean;
}) {
  return (
    <div className="panel metric-card">
      <div className="metric-top">
        <span className="metric-icon">{icon}</span>

        <span className={`metric-trend ${alert ? "alert" : ""}`}>
          {trendUp ? (
            <ArrowUpRight size={13} />
          ) : alert ? (
            <AlertTriangle size={12} />
          ) : (
            <ArrowDownRight size={13} />
          )}

          {trend}
        </span>
      </div>

      <small>{label}</small>

      <div className="metric-value">
        {value}
        <em>{unit}</em>
      </div>
    </div>
  );
}

export default App;
