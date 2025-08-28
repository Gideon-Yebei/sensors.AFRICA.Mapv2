# Sensors.AFRICA Map v2

A modern, interactive Vue 3 application for displaying sensor data on an enhanced OpenLayers map with multiple base layers and theme support.

## ✨ New Features

### 🗺️ Multiple Map Layers
- **Satellite View**: High-resolution satellite imagery (Esri World Imagery)
- **Streets Light**: Clean, modern street map for light themes (MapTiler)
- **Streets Dark**: Dark street map for night viewing (MapTiler/CartoDB)
- **Terrain View**: Topographic terrain map (Esri World Terrain)
- **Road Light/Dark**: Road-focused maps with minimal distractions

### 🎨 Theme Integration
- **Automatic Theme Switching**: Maps adapt to light/dark/system themes
- **Theme-Aware Layers**: Different map styles for different themes
- **Glassmorphism Controls**: All map controls use modern glassmorphic design
- **Persistent Preferences**: User choices saved in localStorage

### 🎛️ Enhanced Controls
- **Layer Switcher**: Beautiful dropdown with thumbnails and descriptions
- **Zoom Controls**: Built-in OpenLayers zoom with glassmorphic styling
- **Reset View**: Quick return to world view
- **Theme Toggle**: Seamless theme switching with animations

## Features

- **Fullscreen Map**: Takes up 100% of viewport height and width
- **Interactive Sensors**: Clickable markers on the map with hover tooltips
- **Sensor Details**: Dedicated pages showing all sensor information
- **Modern UI**: Clean, minimal design using TailwindCSS with glassmorphism
- **Responsive**: Works on desktop and mobile devices
- **Real-time Updates**: Live sensor data with 30-second intervals
- **Multiple Data Types**: PM10, PM2.5, AQI, Temperature, Humidity, Pressure

## Project Structure

```
src/
├── views/
│   ├── MapView.vue          # Enhanced fullscreen map page
│   └── SensorDetailView.vue # Sensor details page
├── composables/
│   └── useMap.ts            # OpenLayers map logic with multiple layers
├── stores/
│   ├── sensors.ts           # Pinia store for sensor data
│   └── theme.ts             # Theme management store
├── services/
│   └── api.ts               # API service for fetching sensor data
├── types/
│   └── sensor.ts            # TypeScript type definitions
├── utils/
│   ├── config.ts            # Map configuration and utilities
│   └── mapStyleUtils.ts     # Map style and theme utilities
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

4. Open your browser and visit `http://localhost:5174`

## Usage

### Map View (`/`)

- **Layer Switching**: Click the layer button to see available map styles
- **Theme Toggle**: Switch between light, dark, and system themes
- **Sensor Filtering**: Use the sensor type selector to filter data
- **Interactive Markers**: Click sensors for details, hover for quick info
- **Zoom & Pan**: Use mouse/touch or built-in zoom controls
- **Reset View**: Return to world view with the reset button

### Sensor Detail View (`/sensor/:id`)

- Shows comprehensive information about a specific sensor
- Displays all available sensor data with color-coded values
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

### Environment Variables

The application uses environment variables for API keys and configuration. Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

#### Required Environment Variables

```env
# API endpoints (already configured)
VITE_APP_API_BASE_URL=https://api.sensors.africa
VITE_APP_GRAFANA_URL=https://grafana.aq.sensors.africa

# Map providers (get your own keys from these services)
VITE_APP_MAPBOX_TOKEN=your_mapbox_token_here
VITE_APP_MAPTILER_KEY=your_maptiler_key_here

# Enable Mapbox Satellite instead of Esri (optional)
VITE_APP_USE_MAPBOX=false
```

#### Getting API Keys

1. **MapTiler** (Free tier available):
   - Sign up at [maptiler.com](https://www.maptiler.com/)
   - Get your API key from the dashboard
   - Free tier includes 100,000 tile requests/month

2. **Mapbox** (Free tier available):
   - Sign up at [mapbox.com](https://www.mapbox.com/)
   - Get your access token from the account dashboard
   - Free tier includes 50,000 map loads/month

3. **Optional Providers**:
   - **Bing Maps**: Get key from [Azure Portal](https://portal.azure.com/)
   - **Google Maps**: Get key from [Google Cloud Console](https://console.cloud.google.com/)

#### Vercel Deployment

For Vercel deployment, add these environment variables in your Vercel dashboard:

1. Go to your Vercel project dashboard
2. Navigate to Settings → Environment Variables
3. Add each variable from your `.env` file:
   - `VITE_APP_API_BASE_URL`
   - `VITE_APP_GRAFANA_URL`
   - `VITE_APP_MAPBOX_TOKEN`
   - `VITE_APP_MAPTILER_KEY`
   - `VITE_APP_USE_MAPBOX` (if using Mapbox)

**Important**: Environment variables in Vercel must be prefixed with `VITE_` to be accessible in the browser.

#### Fallback Behavior

The application gracefully handles missing API keys:

- **No MapTiler key**: Falls back to OpenStreetMap tiles
- **No Mapbox key**: Uses Esri World Imagery for satellite view
- **Network errors**: Automatically falls back to OpenStreetMap

#### Testing Environment Variables Locally

After setting up your `.env` file, test that the environment variables are working:

```bash
# Start development server
npm run dev

# Check browser console for messages like:
# "Using MapTiler Streets Light"
# "Using Esri World Imagery (Satellite)"
```

If you see fallback messages like "falling back to OpenStreetMap", check:
1. Your API keys are correct
2. The environment variables are prefixed with `VITE_`
3. The development server has been restarted after adding new variables

#### Troubleshooting

**Map tiles not loading?**
- Check browser console for error messages
- Verify API keys are valid and have sufficient quota
- Try toggling `VITE_APP_USE_MAPBOX` between `true` and `false`

**Environment variables not working?**
- Ensure variables start with `VITE_` prefix
- Restart the development server after changing `.env`
- Check that `.env` is in the project root, not in `src/`

**Vercel deployment issues?**
- Verify all environment variables are set in Vercel dashboard
- Check Vercel function logs for any errors
- Ensure API keys have CORS enabled for your domain

## Technologies Used

- **Vue 3**: Progressive JavaScript framework with Composition API
- **TypeScript**: Type-safe JavaScript
- **TailwindCSS**: Utility-first CSS framework with custom glassmorphism
- **OpenLayers**: Powerful, high-performance mapping library
- **Pinia**: State management with theme and sensor stores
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

This enhanced version builds upon the original functionality:

✅ **Enhanced**:

- Multiple map layers with theme integration
- Glassmorphism UI design
- Better TypeScript support
- Improved performance with OpenLayers
- Real-time data updates
- Persistent user preferences

✅ **Kept**:

- Map visualization with interactive markers
- Sensor data fetching and processing
- Sensor type filtering
- Color-coded data representation
- Responsive design

❌ **Removed**:

- Vuetify UI components (replaced with Tailwind + custom components)
- Complex dashboards (simplified to map + details)
- Sidebar navigation (fullscreen map experience)
- Header layouts (floating controls)

The new version is significantly more modern and focused on the core map experience with enhanced visual appeal and functionality.
