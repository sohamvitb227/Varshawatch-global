# 🌧️ VarshaWatch Global
### Global Flood Monitoring & Early Warning Dashboard

VarshaWatch Global is an interactive flood-monitoring dashboard designed to visualize global flood events, monitor weather conditions, and provide useful environmental insights through real-time data integration.

The platform combines flood-event information from **GDACS** with weather data from **Open-Meteo** to create a centralized monitoring interface featuring interactive maps, rainfall visualizations, historical event exploration, and weather indicators.

---

## 🌍 Project Overview

Flooding is one of the most significant natural hazards worldwide. Access to timely information about flood events and surrounding weather conditions can help people better understand developing situations.

VarshaWatch Global aims to make this information easier to explore through an interactive dashboard that brings together global flood alerts, geographical event locations, and weather-related indicators.

## ✨ Key Features

### 1. Global Flood Monitoring
- Displays global flood events using GDACS data.
- Interactive geographical visualization of flood-event locations.
- Event selection with location and severity information.
- Visual classification of flood-risk levels.
- Demo-data fallback when live data is unavailable.

### 2. Weather Monitoring
- Temperature monitoring.
- Humidity information.
- Wind speed indicators.
- Precipitation probability.
- Rainfall measurements.

### 3. Interactive Flood Map
- Interactive world map powered by MapLibre GL.
- Multiple visualization layers.
- Flood-risk visualization.
- Rainfall-based event visualization.
- Interactive event markers and information popups.
- Map navigation, reset-view and fullscreen controls.

### 4. Historical Flood Exploration
- Explore historical flood events.
- Historical event filtering and visualization.
- Examine previously recorded flood-event information.

### 5. Sensor Network Dashboard
- Global flood-event coverage map.
- External data-source connection status.
- Hourly rainfall trend visualization.
- Weather and flood-feed monitoring indicators.

### 6. Additional Dashboard Features
- English and Malayalam language interface.
- Emergency information section.
- Organized dashboard interface for monitoring environmental conditions.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript |
| Build Tool | Vite |
| Styling | CSS |
| Mapping | MapLibre GL |
| Charts | Recharts |
| Icons | Lucide React |
| Flood Data | GDACS |
| Weather Data | Open-Meteo |
| Development Environment | Visual Studio Code |

---

## 🔌 Data Sources & APIs

**1. GDACS – Global Disaster Alert and Coordination System**

Used to retrieve global disaster-event information, including flood alerts and geographical event details.

Website: https://www.gdacs.org/

**2. Open-Meteo Weather API**

Used to retrieve weather information such as temperature, humidity, precipitation, wind speed and hourly rainfall.

Website: https://open-meteo.com/

**3. OpenFreeMap**

Used as the map-style provider for the interactive geographical visualization.

Website: https://openfreemap.org/

---

## 📂 Project Structure

```text
varshawatch-global/
│
├── public/
│
├── src/
│   ├── components/
│   │   └── WorldMap.tsx
│   │
│   ├── data/
│   │   ├── gdacs.ts
│   │   ├── historical.ts
│   │   ├── mockData.ts
│   │   ├── waterLevels.ts
│   │   └── weather.ts
│   │
│   ├── App.tsx
│   ├── main.tsx
│   └── styles.css
│
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── README.md
```

---

## 🚀 Getting Started

Follow these steps to run VarshaWatch Global locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git (optional, for cloning the repository)

### 1. Clone the Repository

```bash
git clone https://github.com/sohamvitb227/varshawatch-global.git
```

### 2. Navigate to the Project Directory

```bash
cd varshawatch-global
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal to access the dashboard.

### 5. Create a Production Build

```bash
npm run build
```

---

## 📊 Dashboard Modules

| Module | Purpose |
|---|---|
| Global Overview | Overview of global flood events |
| Flood Monitoring | Flood-event information and severity |
| Weather Monitoring | Weather indicators and rainfall data |
| Historical Events | Exploration of historical flood records |
| Sensor Network | Event coverage, data-source health and rainfall trends |

---

## 🔮 Future Improvements

- Integration of verified river-level and water-gauge observations.
- Expansion of flood forecasting capabilities.
- Additional weather and hydrological data sources.
- Improved geographical filtering and regional analysis.
- More detailed historical flood analytics.
- Enhanced alert and notification mechanisms.
- Improved mobile responsiveness.

---

## ⚠️ Disclaimer

VarshaWatch Global is an educational and informational project developed for environmental data visualization and exploration.

The displayed information depends on the availability and accuracy of external data providers. It should not be treated as an official disaster-warning system or used as a substitute for government emergency alerts and instructions.

---

## 👨‍💻 Author

**Soham Das**
VIT BHOPAL UNIVERSITY

B.Tech – Computer Science and Engineering

GitHub: https://github.com/sohamvitb227

---

⭐ If you find this project interesting, consider giving the repository a star!
