# Sensors.AFRICA Map v2

A clean, lightweight Vue 3 application for displaying sensor data on an interactive map.

## Features

- **Fullscreen Map**: Takes up 100% of viewport height and width
- **Interactive Sensors**: Clickable markers on the map
- **Sensor Details**: Dedicated pages showing all sensor information
- **Modern UI**: Clean, minimal design using TailwindCSS
- **Responsive**: Works on desktop and mobile devices

## Project Structure

```
src/
├── views/
│   ├── MapView.vue          # Fullscreen map page
│   └── SensorDetailView.vue # Sensor details page
├── stores/
│   └── sensors.ts           # Pinia store for sensor data
├── services/
│   └── api.ts               # API service for fetching sensor data
├── types/
│   └── sensor.ts            # TypeScript type definitions
├── utils/
│   └── config.ts            # Map configuration and utilities
└── router/
    └── index.ts             # Vue Router configuration
```

## Getting Started

### Prerequisites

- Node.js 20.19.0 or higher
- pnpm package manager

### Installation

1. Navigate to the mapv2 directory:

   ```bash
   cd mapv2
   ```

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Start the development server:

   ```bash
   pnpm run dev
   ```

4. Open your browser and visit `http://localhost:5173`

## Usage

### Map View (`/`)

- Displays a fullscreen interactive map with sensor markers
- Use the sensor type selector to filter different types of sensors
- Click on any sensor marker to view its details
- View the legend to understand the color coding

### Sensor Detail View (`/sensor/:id`)

- Shows comprehensive information about a specific sensor
- Displays all available sensor data (PM10, PM2.5, AQI, Temperature, Humidity, etc.)
- Includes breadcrumb navigation back to the map
- Shows sensor location coordinates and metadata

## API Integration

The application fetches sensor data from the Sensors.AFRICA API:

- **Base URL**: `https://api.sensors.africa`
- **Endpoint**: `/v2/nodes/list-nodes/?format=json`

The API provides data for:

- Particulate matter (PM10, PM2.5)
- Air Quality Index (AQI)
- Temperature, Humidity, Pressure
- Sensor metadata and location

## Configuration

Environment variables are configured in `.env`:

```env
VITE_APP_API_BASE_URL=https://api.sensors.africa
VITE_APP_TILE_PROVIDER=https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
```

## Technologies Used

- **Vue 3**: Progressive JavaScript framework
- **TypeScript**: Type-safe JavaScript
- **TailwindCSS**: Utility-first CSS framework
- **Leaflet**: Interactive maps
- **Pinia**: State management
- **Vue Router**: Single-page application routing
- **Vite**: Fast build tool and development server

## Development

### Available Scripts

- `pnpm run dev` - Start development server
- `pnpm run build` - Build for production
- `pnpm run preview` - Preview production build
- `pnpm run type-check` - Run TypeScript type checking
- `pnpm run lint` - Lint and fix code

### Code Quality

The project uses ESLint and Prettier for code quality and formatting.

## Migration from Old Project

This refactored version maintains only the essential functionality:

✅ **Kept**:

- Map visualization with Leaflet
- Sensor data fetching and processing
- Interactive markers
- Sensor type filtering
- Color-coded data representation

❌ **Removed**:

- Vuetify UI components
- Complex dashboards and analytics
- Sidebar navigation
- Header layouts
- Unused dependencies

The new version is significantly lighter and focused solely on the map + sensor detail workflow.
