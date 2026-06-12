# CrimeIQ: AI-Driven Crime Analytics & Visualization Platform

CrimeIQ is a state-of-the-art, high-fidelity crime analytics dashboard designed for law enforcement agencies, urban planners, and security analysts. It leverages simulated AI models to forecast hot spots, analyze temporal patterns, optimize patrol routes, and provide an interactive AI chat assistant for natural language querying of crime data.

## User Review Required

> [!IMPORTANT]
> **Aesthetic Theme & Scope:** We are proposing a premium, high-tech dark mode dashboard featuring glassmorphism (semi-transparent blurred cards, neon accents, vibrant gradients) matching modern cyber-security interfaces. It will be built as a highly responsive Single Page Application (SPA) using HTML5, CSS3, and JavaScript, leveraging CDN integrations for mapping (Leaflet.js), charting (Chart.js), and icons (Lucide).
>
> **Interactive AI Agent:** The platform will include a simulated natural language AI analyst. This analyst will parse queries, update the dashboard views dynamically (e.g., zooming the map to a sector when asked, filtering crime types), and output analytical breakdowns.

## Proposed System Features

1. **Interactive Geospatial Dashboard (Leaflet.js)**:
   - Custom dark-themed mapping.
   - Interactive crime hotspots, precinct boundaries, and optimized patrol routes.
   - AI Crime Heatmap toggle layer showing predictive risk density.
   - Incident popups with details (severity, category, dispatch status).
2. **Temporal & Categorical Charts (Chart.js)**:
   - **Crime Trend & AI Forecast**: Historical monthly data overlayed with a dashed line representing the AI's predictive forecast.
   - **Hourly Frequency vs. Day of Week**: Heat grid visualization showing peak hours of activity.
   - **Crime Category Breakdown**: Radial or doughnut chart detailing distribution.
   - **Resolution & Arrest Metrics**: Stacked bar chart showing crime status (Open, Investigating, Resolved).
3. **AI Copilot & Incident Command Panel**:
   - **AI Command Center Chat**: Interactive side-panel allowing users to type queries (e.g., *"Show high risk zones for tonight"*, *"Filter property crimes in Sector A"*, *"What are the patrol recommendations?"*).
   - **AI Risk Engine Card**: Shows real-time system state (Global Threat Level, Top Risk Sector, Predicted Peak Threat Hours).
   - **Patrol Recommendation Generator**: Dynamic AI-generated operational recommendations based on the active map filters.
4. **Real-time Incident Dispatch Feed**:
   - Live stream of simulated dispatch alerts popping up with sound effects, audio-visual waves, and auto-updating dashboard metrics.
5. **Interactive Crime Intake & Assessment**:
   - Report intake form that triggers a simulated "AI Threat Assessment" (determining priority level, threat radius, and generating automated patrol dispatches).

---

## Proposed Changes

We will create a structured client-side web application in the workspace directory.

### Core Dashboard Files

#### [NEW] [index.html](file:///c:/Users/ankit/OneDrive/Desktop/crimeiq-platform/index.html)
The primary entry point, housing the dashboard structure, sidebar navigations, responsive layouts for mapping/charting widgets, AI chat modal/drawer, and script links.

#### [NEW] [style.css](file:///c:/Users/ankit/OneDrive/Desktop/crimeiq-platform/style.css)
The design system of CrimeIQ:
- Modern variables (HSL colors, dark mode gradients, neon glow shadows, border-radii).
- Glassmorphic card styling (backdrop filters, borders with translucent white).
- Interactive animations (map ping effects, AI text streaming, pulsing dispatch indicators).
- Responsive media queries supporting modern monitors and tablets.

#### [NEW] [mockData.js](file:///c:/Users/ankit/OneDrive/Desktop/crimeiq-platform/mockData.js)
A robust, pre-seeded database of 150+ crime records across a simulated metropolitan area (e.g., Metro City) containing:
- Specific latitude/longitude coordinates (grouped into Sectors A, B, C, D).
- Category (Violent, Property, Cyber, Narcotics, Public Disturbance).
- Timestamps (spread across hours and days of the week).
- Status (Open, Investigating, Resolved).
- Severity level (Low, Medium, High, Critical).

#### [NEW] [app.js](file:///c:/Users/ankit/OneDrive/Desktop/crimeiq-platform/app.js)
The brain of the platform:
- **Map Controller**: Initializing Leaflet, creating custom map tiles, overlays, and hot-spot layers.
- **Charts Controller**: Initializing and updating Chart.js instances based on filters.
- **Real-time Dispatch Generator**: A background generator that pushes new simulated incidents every 45-60 seconds, triggering layout flashes and updating charts.
- **AI Analytics Engine**: A mock natural language processor that matches keywords to filter the map, calculate risk percentages, and render chat responses with an animated typing effect.

---

## Verification Plan

### Manual Verification
1. **Interactive Filtering**: Filter by category, sector, or severity and verify that the Leaflet map and Chart.js visualizations update instantaneously.
2. **AI Command Center Chat**:
   - Type *"Show drug activity"* -> Map should filter to Narcotics, AI should respond with insights.
   - Type *"Where is the highest risk?"* -> AI should highlight Sector B and give a tactical reasoning.
   - Type *"Reset filters"* -> Reset the dashboard view.
3. **Dispatch Simulator**: Verify that new incident cards slide in, flash amber/red based on severity, and immediately increment the dashboard indicators.
4. **Report Submission**: Create a mock incident through the ingestion form, submit, and confirm that the "AI assessor" logs it, assigns coordinates, and plots it onto the active map.
5. **UI & Responsiveness**: Test viewport resizing to ensure side panels, charts, and maps stack correctly and maintain readability.
