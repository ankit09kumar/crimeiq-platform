// CrimeIQ Platform - Main Application Logic

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const elClock = document.getElementById('current-time');
  const btnSoundToggle = document.getElementById('btn-sound-toggle');
  const btnReportCrime = document.getElementById('btn-report-crime');
  const btnPauseSim = document.getElementById('btn-pause-simulation');
  const logFeedContainer = document.getElementById('dispatch-log-feed');
  
  // Filters
  const filterCategory = document.getElementById('filter-category');
  const filterSector = document.getElementById('filter-sector');
  const filterSeverity = document.getElementById('filter-severity');
  
  // Layer Checkboxes
  const chkHeatmaps = document.getElementById('chk-heatmaps');
  const chkPatrols = document.getElementById('chk-patrols');
  const chkPrecincts = document.getElementById('chk-precincts');
  
  // Stats Counters
  const valRiskLevel = document.getElementById('val-risk-level');
  const valRiskSub = document.getElementById('val-risk-sub');
  const trendIcon = document.getElementById('trend-icon');
  const valUnresolved = document.getElementById('val-unresolved');
  const valTotalLogged = document.getElementById('val-total-logged');
  const valPatrols = document.getElementById('val-patrols');
  const valResolution = document.getElementById('val-resolution');
  
  // AI Chat & Insights
  const chatHistory = document.getElementById('chat-history-container');
  const chatInputForm = document.getElementById('chat-input-form');
  const chatUserInput = document.getElementById('chat-user-input');
  const quickSuggestions = document.getElementById('quick-action-suggestions');
  const aiInsightFocus = document.getElementById('ai-insight-focus');
  const aiInsightHours = document.getElementById('ai-insight-hours');
  const aiInsightAction = document.getElementById('ai-insight-action');
  
  // Modal Elements
  const reportModal = document.getElementById('report-modal');
  const btnModalClose = document.getElementById('btn-modal-close');
  const btnModalCancel = document.getElementById('btn-modal-cancel');
  const formReport = document.getElementById('incident-report-form');
  const modalCategory = document.getElementById('modal-category');
  const modalType = document.getElementById('modal-type');
  const modalAiOverlay = document.getElementById('modal-ai-overlay');
  const modalAiStatus = document.getElementById('ai-modal-status-text');
  
  // Audio Controls
  const soundAlert = document.getElementById('audio-alert');
  const soundTyping = document.getElementById('audio-typing');

  // --- App State ---
  let activeFilters = { category: 'ALL', sector: 'ALL', severity: 'ALL' };
  let db = [...CRIME_DATABASE]; // Clone global database from mockData.js
  let audioEnabled = true;
  let simulationActive = true;
  let map = null;
  let markersLayer = null;
  let heatmapLayer = null;
  let sectorOutlinesLayer = null;
  let patrolRoutesLayer = null;
  let charts = { category: null, trend: null, density: null };
  let simulationTimer = null;

  // Set sound volumes
  if (soundAlert) soundAlert.volume = 0.35;
  if (soundTyping) soundTyping.volume = 0.15;

  // --- Clock Trigger ---
  function updateClock() {
    const now = new Date();
    elClock.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
  setInterval(updateClock, 1000);
  updateClock();

  // --- Sound Toggle ---
  btnSoundToggle.addEventListener('click', () => {
    audioEnabled = !audioEnabled;
    if (audioEnabled) {
      btnSoundToggle.innerHTML = '<i class="fa-solid fa-volume-high"></i> Alerts On';
      btnSoundToggle.className = 'btn btn-glow';
    } else {
      btnSoundToggle.innerHTML = '<i class="fa-solid fa-volume-xmark"></i> Muted';
      btnSoundToggle.className = 'btn';
    }
  });

  function playSound(audioEl) {
    if (!audioEnabled || !audioEl) return;
    try {
      audioEl.currentTime = 0;
      audioEl.play().catch(e => console.log('Audio playback prevented by browser auto-play policy.'));
    } catch (err) {
      console.error('Audio play error:', err);
    }
  }

  // --- Map Initialization ---
  function initMap() {
    // Metro City Center
    map = L.map('map', {
      zoomControl: false,
      attributionControl: false
    }).setView([METRO_CITY_CENTER.lat, METRO_CITY_CENTER.lng], 12);

    // Zoom buttons position
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Dark Matter Map Tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19
    }).addTo(map);

    // Initialize layers
    markersLayer = L.layerGroup().addTo(map);
    sectorOutlinesLayer = L.layerGroup().addTo(map);
    patrolRoutesLayer = L.layerGroup(); // Not added by default, controlled by checkbox

    // Draw Sector Outlines (Precinct Boundaries)
    drawSectorBoundaries();

    // Draw Patrol Vectors
    drawPatrolVectors();

    // Event listeners for map checkboxes
    chkHeatmaps.addEventListener('change', updateMapLayers);
    chkPatrols.addEventListener('change', updateMapLayers);
    chkPrecincts.addEventListener('change', updateMapLayers);
  }

  function drawSectorBoundaries() {
    sectorOutlinesLayer.clearLayers();
    if (!chkPrecincts.checked) return;

    // Define colors for each sector boundary
    const sectorColors = {
      'Sector A': '#00f2fe',
      'Sector B': '#af52de',
      'Sector C': '#ff9500',
      'Sector D': '#ff3b30'
    };

    Object.keys(SECTORS).forEach(key => {
      const sector = SECTORS[key];
      // Draw circle boundary representing the active precinct sector
      L.circle([sector.lat, sector.lng], {
        color: sectorColors[key],
        weight: 1.5,
        fillColor: sectorColors[key],
        fillOpacity: 0.04,
        dashArray: '5, 8',
        radius: sector.radius * 75000 // scaling degrees to approx meters for visual representation
      })
      .bindTooltip(sector.name, { sticky: true, className: 'leaflet-tooltip-dark' })
      .addTo(sectorOutlinesLayer);
    });
  }

  function drawPatrolVectors() {
    patrolRoutesLayer.clearLayers();
    
    // Draw optimized connection lines (simulated high probability route corridors)
    const points = [
      [SECTORS['Sector A'].lat, SECTORS['Sector A'].lng],
      [SECTORS['Sector B'].lat, SECTORS['Sector B'].lng],
      [SECTORS['Sector D'].lat, SECTORS['Sector D'].lng],
      [SECTORS['Sector C'].lat, SECTORS['Sector C'].lng],
      [SECTORS['Sector A'].lat, SECTORS['Sector A'].lng]
    ];

    L.polyline(points, {
      color: '#00f2fe',
      weight: 3,
      opacity: 0.6,
      dashArray: '10, 10',
      className: 'patrol-vector-line'
    })
    .bindTooltip("AI Optimized Patrol Vector Corridor", { sticky: true })
    .addTo(patrolRoutesLayer);
  }

  function updateMapLayers() {
    // Precinct lines
    if (chkPrecincts.checked) {
      if (!map.hasLayer(sectorOutlinesLayer)) map.addLayer(sectorOutlinesLayer);
      drawSectorBoundaries();
    } else {
      if (map.hasLayer(sectorOutlinesLayer)) map.removeLayer(sectorOutlinesLayer);
    }

    // Patrol overlay
    if (chkPatrols.checked) {
      if (!map.hasLayer(patrolRoutesLayer)) map.addLayer(patrolRoutesLayer);
    } else {
      if (map.hasLayer(patrolRoutesLayer)) map.removeLayer(patrolRoutesLayer);
    }

    // Refresh markers & heatmaps
    renderGeospatialData();
  }

  function renderGeospatialData() {
    markersLayer.clearLayers();
    if (heatmapLayer && map.hasLayer(heatmapLayer)) {
      map.removeLayer(heatmapLayer);
    }

    // Filter database
    const filteredData = getFilteredData();

    // Map severity to weighting for heatmap
    const severityWeight = { 'Critical': 1.0, 'High': 0.7, 'Medium': 0.4, 'Low': 0.2 };

    const heatmapPoints = [];

    filteredData.forEach(incident => {
      // Pin Color
      const color = CRIME_CATEGORIES[incident.category].color;

      // Add point for Heatmap layer
      heatmapPoints.push([incident.latitude, incident.longitude, severityWeight[incident.severity]]);

      // Create Custom Neon Dot Icon
      const customIcon = L.divIcon({
        className: 'custom-map-marker',
        html: `<div class="map-pulse-pin" style="background-color: ${color}; border-color: #fff; box-shadow: 0 0 10px ${color}"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7]
      });

      // Build details window markup
      const popupHtml = `
        <div class="popup-details">
          <div class="popup-header">
            <span style="color: ${color}">${incident.type}</span>
            <span class="popup-tag" style="background: ${color}22; color: ${color}; border: 1px solid ${color}44">${incident.severity}</span>
          </div>
          <div><strong>ID:</strong> ${incident.id}</div>
          <div><strong>Sector:</strong> ${incident.sector}</div>
          <div><strong>Assigned:</strong> ${incident.officerAssigned}</div>
          <div><strong>Log:</strong> <span style="color: var(--text-secondary)">${incident.description}</span></div>
          <div style="font-size:0.75rem; color:var(--text-muted); text-align:right; margin-top:0.2rem">
            ${new Date(incident.timestamp).toLocaleString()}
          </div>
        </div>
      `;

      L.marker([incident.latitude, incident.longitude], { icon: customIcon })
        .bindPopup(popupHtml)
        .addTo(markersLayer);
    });

    // Render Heatmap if toggled
    if (chkHeatmaps.checked && heatmapPoints.length > 0) {
      heatmapLayer = L.heatLayer(heatmapPoints, {
        radius: 25,
        blur: 15,
        maxZoom: 14,
        gradient: {
          0.2: 'blue',
          0.4: 'cyan',
          0.6: 'lime',
          0.8: 'yellow',
          1.0: 'red'
        }
      }).addTo(map);
    }
  }

  // --- Filtering Database Core ---
  function getFilteredData() {
    return db.filter(item => {
      const matchCat = activeFilters.category === 'ALL' || item.category === activeFilters.category;
      const matchSector = activeFilters.sector === 'ALL' || item.sector === activeFilters.sector;
      const matchSev = activeFilters.severity === 'ALL' || item.severity === activeFilters.severity;
      return matchCat && matchSector && matchSev;
    });
  }

  function updateDashboard() {
    const filtered = getFilteredData();

    // 1. Recalculate Summary Cards
    // Active Cases count (Open + Investigating)
    const activeCount = filtered.filter(item => item.status !== 'Resolved').length;
    valUnresolved.textContent = activeCount;
    valTotalLogged.textContent = filtered.length;

    // Resolution Rate
    const resolvedCount = filtered.filter(item => item.status === 'Resolved').length;
    const rate = filtered.length > 0 ? ((resolvedCount / filtered.length) * 100).toFixed(1) : "100.0";
    valResolution.textContent = `${rate}%`;

    // Active Patrol strength (dynamic correlation based on incident counts)
    const patrolUnits = Math.max(5, Math.ceil(filtered.length / 8));
    valPatrols.textContent = patrolUnits;

    // AI Risk Index Rating (Critical/High counts)
    const highThreatCount = filtered.filter(item => item.severity === 'High' || item.severity === 'Critical').length;
    let riskLevel = "LOW";
    let riskClass = "trend-down";
    let subText = "Optimal Security Profile";

    if (highThreatCount > 25) {
      riskLevel = "CRITICAL";
      riskClass = "trend-up";
      subText = "Immediate Patrol Lockdowns Recommended";
      valRiskLevel.style.color = 'var(--color-violent)';
    } else if (highThreatCount > 12) {
      riskLevel = "HIGH";
      riskClass = "trend-up";
      subText = "+8.6% Tactical Variance";
      valRiskLevel.style.color = 'var(--color-property)';
    } else if (highThreatCount > 5) {
      riskLevel = "MEDIUM";
      riskClass = "trend-up";
      subText = "+2.4% Variance Detected";
      valRiskLevel.style.color = 'var(--color-narcotics)';
    } else {
      valRiskLevel.style.color = 'var(--color-disturbance)';
    }
    
    valRiskLevel.textContent = riskLevel;
    valRiskSub.textContent = subText;
    trendIcon.className = `fa-solid ${riskLevel === 'LOW' ? 'fa-arrow-trend-down trend-down' : 'fa-arrow-trend-up trend-up'}`;

    // 2. Refresh GIS Overlays
    renderGeospatialData();

    // 3. Re-render Visual Charts
    updateCharts(filtered);

    // 4. Update Sidebar AI Panel Parameters
    document.getElementById('val-precision').textContent = (94.0 + (filtered.length % 15) * 0.1).toFixed(1) + "%";
    document.getElementById('val-latency').textContent = (10 + (filtered.length % 5)).toString() + "ms";

    // Update AI Left Insights Box based on active filters
    updateAiInsights(filtered);
  }

  function updateAiInsights(filtered) {
    if (activeFilters.category !== 'ALL') {
      aiInsightFocus.textContent = `Focusing on ${activeFilters.category} activity. AI reports cluster concentration points across Sector ${activeFilters.sector !== 'ALL' ? activeFilters.sector.slice(-1) : 'B Waterfront'}.`;
    } else {
      aiInsightFocus.textContent = "Sector B is designated as a High Threat zone for late night Property / Drug activity. Patrol strength should be reinforced by +25%.";
    }

    const highHours = filtered.filter(i => {
      const hrs = new Date(i.timestamp).getHours();
      return hrs >= 22 || hrs <= 2;
    }).length;

    const percentage = filtered.length > 0 ? ((highHours / filtered.length) * 100).toFixed(0) : 0;
    aiInsightHours.textContent = `Temporal patterns reveal ${percentage}% of current subset occurrences take place between 22:00 and 02:00. Peak threat active.`;
    
    if (chkPatrols.checked) {
      aiInsightAction.textContent = "AI Optimized Patrol routes active on map interface. Patrol units synchronized.";
    } else {
      aiInsightAction.textContent = "Deploy the Patrol Vector Corridor to route patrols through peak spatial nodes.";
    }
  }

  // --- Chart.js Configurations ---
  function initCharts() {
    const filtered = getFilteredData();

    // 1. Category Distribution
    const ctxCategory = document.getElementById('chart-category-dist').getContext('2d');
    charts.category = new Chart(ctxCategory, {
      type: 'doughnut',
      data: getCategoryChartData(filtered),
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#94a3b8', font: { family: 'Outfit', size: 11 }, boxWidth: 12 }
          }
        },
        cutout: '60%'
      }
    });

    // 2. Trend & AI Forecast
    const ctxTrend = document.getElementById('chart-forecast-trend').getContext('2d');
    charts.trend = new Chart(ctxTrend, {
      type: 'line',
      data: getTrendChartData(filtered),
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { color: '#94a3b8', font: { family: 'Outfit', size: 11 } }
          }
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#94a3b8', font: { family: 'Outfit' } } },
          y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#94a3b8', font: { family: 'Outfit' } } }
        }
      }
    });

    // 3. Sector Activity Density
    const ctxDensity = document.getElementById('chart-sector-density').getContext('2d');
    charts.density = new Chart(ctxDensity, {
      type: 'bar',
      data: getSectorChartData(filtered),
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#94a3b8', font: { family: 'Outfit' } } },
          y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#94a3b8', font: { family: 'Outfit' } } }
        }
      }
    });
  }

  function updateCharts(filteredData) {
    if (!charts.category || !charts.trend || !charts.density) return;

    // Update Category Distribution
    const catData = getCategoryChartData(filteredData);
    charts.category.data.labels = catData.labels;
    charts.category.data.datasets[0].data = catData.datasets[0].data;
    charts.category.update();

    // Update Trend Chart
    const trendData = getTrendChartData(filteredData);
    charts.trend.data.labels = trendData.labels;
    charts.trend.data.datasets[0].data = trendData.datasets[0].data;
    charts.trend.data.datasets[1].data = trendData.datasets[1].data;
    charts.trend.update();

    // Update Sector Density
    const sectorData = getSectorChartData(filteredData);
    charts.density.data.labels = sectorData.labels;
    charts.density.data.datasets[0].data = sectorData.datasets[0].data;
    charts.density.update();
  }

  // --- Chart Helpers for data mapping ---
  function getCategoryChartData(data) {
    const counts = { 'Violent': 0, 'Property': 0, 'Narcotics': 0, 'Cyber': 0, 'Public Disturbance': 0 };
    data.forEach(item => {
      if (counts[item.category] !== undefined) counts[item.category]++;
    });

    return {
      labels: Object.keys(counts),
      datasets: [{
        data: Object.values(counts),
        backgroundColor: [
          '#ff3b30', // Violent
          '#ff9500', // Property
          '#af52de', // Narcotics
          '#00f2fe', // Cyber
          '#34c759'  // Disturbance
        ],
        borderWidth: 0
      }]
    };
  }

  function getTrendChartData(data) {
    // Generate daily buckets for last 10 days
    const labels = [];
    const historicalCounts = [];
    const forecastCounts = [];
    const now = new Date("2026-06-08T18:35:00Z");

    for (let i = 9; i >= 0; i--) {
      const d = new Date(now.getTime());
      d.setDate(now.getDate() - i);
      labels.push(d.toLocaleDateString([], { month: 'short', day: 'numeric' }));
      
      // Filter count
      const startOfDay = new Date(d.setHours(0,0,0,0)).getTime();
      const endOfDay = new Date(d.setHours(23,59,59,999)).getTime();
      
      const count = data.filter(item => {
        const itemTime = new Date(item.timestamp).getTime();
        return itemTime >= startOfDay && itemTime <= endOfDay;
      }).length;

      historicalCounts.push(count);
      forecastCounts.push(null); // No forecast on historical days
    }

    // Connect forecast line from the last historical point
    forecastCounts[9] = historicalCounts[9];

    // Generate forecast for next 4 days
    for (let i = 1; i <= 4; i++) {
      const d = new Date(now.getTime());
      d.setDate(now.getDate() + i);
      labels.push(d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + " (AI)");

      // Forecast simple model: weighted average of previous days plus random variance
      const previousAvg = (historicalCounts[9] + historicalCounts[8] + historicalCounts[7]) / 3;
      const forecastVal = Math.max(2, Math.round(previousAvg + (Math.sin(i) * 1.5) + (i % 2 === 0 ? 0.5 : -0.5)));
      forecastCounts.push(forecastVal);
      historicalCounts.push(null); // No historical logs in future
    }

    return {
      labels: labels,
      datasets: [
        {
          label: 'Historical Alerts',
          data: historicalCounts,
          borderColor: '#4364f7',
          backgroundColor: 'rgba(67, 100, 247, 0.05)',
          fill: true,
          tension: 0.3
        },
        {
          label: 'AI Forecast',
          data: forecastCounts,
          borderColor: '#00f2fe',
          borderDash: [5, 5],
          backgroundColor: 'transparent',
          fill: false,
          tension: 0.3
        }
      ]
    };
  }

  function getSectorChartData(data) {
    const sectors = { 'Sector A': 0, 'Sector B': 0, 'Sector C': 0, 'Sector D': 0 };
    data.forEach(item => {
      if (sectors[item.sector] !== undefined) sectors[item.sector]++;
    });

    return {
      labels: ['Sector A', 'Sector B', 'Sector C', 'Sector D'],
      datasets: [{
        data: Object.values(sectors),
        backgroundColor: [
          'rgba(0, 242, 254, 0.45)', // Sector A (Cyan)
          'rgba(175, 82, 222, 0.45)', // Sector B (Purple)
          'rgba(255, 149, 0, 0.45)', // Sector C (Amber)
          'rgba(255, 59, 48, 0.45)'   // Sector D (Red)
        ],
        borderColor: [
          '#00f2fe',
          '#af52de',
          '#ff9500',
          '#ff3b30'
        ],
        borderWidth: 1.5
      }]
    };
  }

  // --- Live Dispatch Ticker / Simulation Section ---
  function initLiveFeed() {
    logFeedContainer.innerHTML = '';
    // Seed initial 5 feed items from our newest database records
    const recent = db.slice(0, 5);
    recent.forEach(incident => {
      addIncidentToFeed(incident, false);
    });
  }

  function addIncidentToFeed(incident, isNew = true) {
    const color = CRIME_CATEGORIES[incident.category].color;
    const item = document.createElement('div');
    item.className = `dispatch-item severity-${incident.severity.toLowerCase()}`;
    
    const timeStr = new Date(incident.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    item.innerHTML = `
      <div class="dispatch-meta">
        <span style="color: ${color}"><i class="fa-solid fa-triangle-exclamation"></i> ${incident.type}</span>
        <span>${timeStr}</span>
      </div>
      <div class="dispatch-desc">${incident.description}</div>
      <div class="dispatch-footer">
        <span>LOC: ${incident.sector}</span>
        <span>UNIT: ${incident.officerAssigned.split(' ').slice(-1)[0]}</span>
      </div>
    `;

    // Add elements to top of dispatch log list
    logFeedContainer.insertBefore(item, logFeedContainer.firstChild);

    // Caps dispatch list count to avoid UI overload
    if (logFeedContainer.children.length > 15) {
      logFeedContainer.removeChild(logFeedContainer.lastChild);
    }

    if (isNew) {
      playSound(soundAlert);
      // Trigger temporary glowing border on the metric cards to show data refresh
      document.getElementById('card-active-incidents').style.boxShadow = '0 0 15px rgba(0, 242, 254, 0.3)';
      setTimeout(() => {
        document.getElementById('card-active-incidents').style.boxShadow = 'none';
      }, 1500);
    }
  }

  function startSimulation() {
    simulationTimer = setInterval(() => {
      if (!simulationActive) return;

      // Generate a new random incident
      const categories = Object.keys(CRIME_CATEGORIES);
      const cat = categories[Math.floor(Math.random() * categories.length)];
      const types = CRIME_CATEGORIES[cat].types;
      const type = types[Math.floor(Math.random() * types.length)];
      const severities = CRIME_CATEGORIES[cat].severities;
      const severity = severities[Math.floor(Math.random() * severities.length)];

      const sectorKeys = Object.keys(SECTORS);
      const sectorKey = sectorKeys[Math.floor(Math.random() * sectorKeys.length)];
      const sec = SECTORS[sectorKey];

      // Circular distribution
      const theta = Math.random() * 2 * Math.PI;
      const distance = Math.random() * sec.radius;
      const lat = sec.lat + distance * Math.sin(theta);
      const lng = sec.lng + distance * Math.cos(theta);

      const officers = OFFICERS;
      const officer = officers[Math.floor(Math.random() * officers.length)];

      const incident = {
        id: `CR-2026-${String(db.length + 1).padStart(4, '0')}`,
        category: cat,
        type: type,
        timestamp: new Date().toISOString(),
        latitude: parseFloat(lat.toFixed(6)),
        longitude: parseFloat(lng.toFixed(6)),
        sector: sectorKey,
        severity: severity,
        status: 'Open',
        officerAssigned: officer,
        description: `Simulated dispatch: ${type} reported. Incident logged in ${sectorKey}. Dispatching units.`
      };

      db.unshift(incident); // add to top of active list
      addIncidentToFeed(incident, true);
      updateDashboard();
    }, 45000); // Trigger new event every 45s
  }

  btnPauseSim.addEventListener('click', () => {
    simulationActive = !simulationActive;
    if (simulationActive) {
      btnPauseSim.innerHTML = '<i class="fa-solid fa-pause"></i>';
      btnPauseSim.title = "Pause simulation logs";
    } else {
      btnPauseSim.innerHTML = '<i class="fa-solid fa-play"></i>';
      btnPauseSim.title = "Resume simulation logs";
    }
  });

  // --- UI Filter Events ---
  filterCategory.addEventListener('change', (e) => {
    activeFilters.category = e.target.value;
    updateDashboard();
  });
  filterSector.addEventListener('change', (e) => {
    activeFilters.sector = e.target.value;
    updateDashboard();
  });
  filterSeverity.addEventListener('change', (e) => {
    activeFilters.severity = e.target.value;
    updateDashboard();
  });

  // --- AI Chat Assistant Core Logic ---
  function appendChatBubble(sender, message) {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${sender}`;
    bubble.textContent = message;
    chatHistory.appendChild(bubble);
    chatHistory.scrollTop = chatHistory.scrollHeight;
  }

  function appendAITyping() {
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble ai typing-indicator-bubble';
    bubble.id = 'ai-typing-indicator';
    bubble.innerHTML = `
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    `;
    chatHistory.appendChild(bubble);
    chatHistory.scrollTop = chatHistory.scrollHeight;
  }

  function removeAITyping() {
    const el = document.getElementById('ai-typing-indicator');
    if (el) el.remove();
  }

  function simulateAiReply(userQuery) {
    const queryClean = userQuery.toLowerCase();
    appendAITyping();
    playSound(soundTyping);

    setTimeout(() => {
      removeAITyping();
      let reply = "";

      if (queryClean.includes("high risk") || queryClean.includes("danger") || queryClean.includes("threat")) {
        // High Risk Zones Focus
        activeFilters.severity = "High";
        filterSeverity.value = "High";
        activeFilters.sector = "Sector B";
        filterSector.value = "Sector B";
        
        reply = "Analysis Complete: Risk Engine highlights Sector B (Industrial Waterfront) as the primary threat focal point. Sector B contains the highest density of high-severity drug offenses and grand theft auto. I have narrowed the map viewport to Sector B (High Severity) to display tactical incident markers.";
        
        map.setView([SECTORS['Sector B'].lat, SECTORS['Sector B'].lng], 13.5);
        updateDashboard();
      } 
      else if (queryClean.includes("narcotics") || queryClean.includes("drug")) {
        activeFilters.category = "Narcotics";
        filterCategory.value = "Narcotics";
        activeFilters.sector = "Sector B";
        filterSector.value = "Sector B";

        reply = "Processing Narcotics Query: Displaying drug-related reports in Sector B. In the last 30 days, narcotics offenses in Sector B accounted for 64% of total narcotics violations. Incident hotspots are concentrated near coordinates [40.722, -73.959]. Recommend deploying an drug interdiction patrol.";
        
        map.setView([SECTORS['Sector B'].lat, SECTORS['Sector B'].lng], 14);
        updateDashboard();
      }
      else if (queryClean.includes("patrol") || queryClean.includes("optimize") || queryClean.includes("vector")) {
        chkPatrols.checked = true;
        updateMapLayers();
        
        reply = "Operational Directives Generated: I have plotted the Optimized Patrol Vector Corridor across all sectors. This route connects the four major hot-spot centers of Metro City. Standard patrol frequency should be increased along this corridor, particularly during peak threat hours (22:00 - 02:00).";
        
        map.setView([METRO_CITY_CENTER.lat, METRO_CITY_CENTER.lng], 12);
      }
      else if (queryClean.includes("cyber") || queryClean.includes("hack") || queryClean.includes("phish")) {
        activeFilters.category = "Cyber";
        filterCategory.value = "Cyber";
        activeFilters.sector = "Sector A";
        filterSector.value = "Sector A";

        reply = "Cyber Operations Assessment: Filtering for Cyber attacks in Sector A (Downtown / Financial). Cyber crimes in Sector A are concentrated primarily on financial groups, including ransomware attempts and localized phishing campaigns. High severity cyber breaches occurred within normal business hours (09:00 - 17:00). Threat level: elevated.";
        
        map.setView([SECTORS['Sector A'].lat, SECTORS['Sector A'].lng], 14);
        updateDashboard();
      }
      else if (queryClean.includes("reset") || queryClean.includes("clear") || queryClean.includes("all")) {
        activeFilters = { category: 'ALL', sector: 'ALL', severity: 'ALL' };
        filterCategory.value = 'ALL';
        filterSector.value = 'ALL';
        filterSeverity.value = 'ALL';
        chkPatrols.checked = false;
        updateMapLayers();

        reply = "Filters Cleared: System dashboard has been reset. Leaflet overlays are displaying all 160 active records for Metro City. Risk Level indices recalculated.";
        
        map.setView([METRO_CITY_CENTER.lat, METRO_CITY_CENTER.lng], 12);
        updateDashboard();
      }
      else if (queryClean.includes("violent") || queryClean.includes("assault") || queryClean.includes("robbery")) {
        activeFilters.category = "Violent";
        filterCategory.value = "Violent";
        activeFilters.sector = "ALL";
        filterSector.value = "ALL";

        reply = "Violent Crime Mapping: Rendering violent incidents across all sectors. Major incidents occur in Sector D (Midtown) and Sector B (Waterfront). Over 70% of violent incidents are classified as High/Critical severity and take place late night. Recommendations: Double sector patrols between Friday-Sunday 22:00 to 04:00.";
        
        map.setView([METRO_CITY_CENTER.lat, METRO_CITY_CENTER.lng], 12);
        updateDashboard();
      }
      else {
        // Fallback or Sector match
        let matchedSector = null;
        if (queryClean.includes("sector a") || queryClean.includes("financial")) matchedSector = "Sector A";
        else if (queryClean.includes("sector b") || queryClean.includes("waterfront")) matchedSector = "Sector B";
        else if (queryClean.includes("sector c") || queryClean.includes("residential")) matchedSector = "Sector C";
        else if (queryClean.includes("sector d") || queryClean.includes("midtown")) matchedSector = "Sector D";

        if (matchedSector) {
          activeFilters.sector = matchedSector;
          filterSector.value = matchedSector;
          const sectorName = SECTORS[matchedSector].name;
          
          reply = `Focusing analysis on ${sectorName}. Crime frequency in this zone is average. Sector parameters loaded. I have centered the map viewport around the precinct center coordinates.`;
          
          map.setView([SECTORS[matchedSector].lat, SECTORS[matchedSector].lng], 13.5);
          updateDashboard();
        } else {
          reply = `Query parsed: "${userQuery}". AI core reasoning indicates standard operational parameters are active. Feel free to ask me to filter specific crime types (e.g. 'drugs', 'cyber', 'violent') or areas (e.g. 'Sector B').`;
        }
      }

      // Print output with streaming typewriter text effect
      printStreamingText(reply);
    }, 1200);
  }

  function printStreamingText(message) {
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble ai';
    chatHistory.appendChild(bubble);
    chatHistory.scrollTop = chatHistory.scrollHeight;

    const words = message.split(' ');
    let index = 0;
    
    function addNextWord() {
      if (index < words.length) {
        bubble.textContent += (index === 0 ? '' : ' ') + words[index];
        index++;
        chatHistory.scrollTop = chatHistory.scrollHeight;
        
        // play typing sound at periodic intervals
        if (index % 3 === 0) {
          playSound(soundTyping);
        }
        
        setTimeout(addNextWord, 45); // Adjust typing speed here
      }
    }
    
    addNextWord();
  }

  // Event Listeners for Chat submits
  chatInputForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = chatUserInput.value.trim();
    if (!val) return;

    appendChatBubble('user', val);
    chatUserInput.value = '';
    
    // Simulate thinking and responding
    simulateAiReply(val);
  });

  // Action Suggestion pills click listeners
  quickSuggestions.addEventListener('click', (e) => {
    if (e.target.classList.contains('suggestion-pill')) {
      const text = e.target.getAttribute('data-query');
      appendChatBubble('user', text);
      simulateAiReply(text);
    }
  });

  // --- Modal Forms & Crime Submissions ---
  
  // Category change in modal: populate subcategory types
  modalCategory.addEventListener('change', (e) => {
    populateModalTypes(e.target.value);
  });

  function populateModalTypes(category) {
    modalType.innerHTML = '';
    const types = CRIME_CATEGORIES[category].types;
    types.forEach(t => {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = t;
      modalType.appendChild(opt);
    });
  }

  // Initialize modal drop-downs
  populateModalTypes('Violent');

  btnReportCrime.addEventListener('click', () => {
    reportModal.classList.add('active');
  });

  function closeModal() {
    reportModal.classList.remove('active');
    modalAiOverlay.classList.remove('active');
    formReport.reset();
    populateModalTypes('Violent');
  }

  btnModalClose.addEventListener('click', closeModal);
  btnModalCancel.addEventListener('click', closeModal);

  formReport.addEventListener('submit', (e) => {
    e.preventDefault();

    const cat = modalCategory.value;
    const type = modalType.value;
    const sector = modalSector.value;
    const severity = modalSeverity.value;
    const desc = modalDesc.value;

    // Show high-tech loading screen
    modalAiOverlay.classList.add('active');
    
    // Series of log notifications
    const logs = [
      "INGESTING NEW DISPATCH INCIDENT REPORT...",
      "AI NATURAL LANGUAGE PARSING EXTRACTING THREAT DENSITY...",
      "GENERATING COORDINATES CENTERING AROUND SECTOR COORDINATES...",
      "AI RISK ESTIMATION CALCULATING CRIME MAP OVERLAYS...",
      "ALERT GENERATED: DISPATCHING NEAREST PATROL UNIT!"
    ];

    let logIndex = 0;
    const interval = setInterval(() => {
      if (logIndex < logs.length) {
        modalAiStatus.textContent = logs[logIndex];
        logIndex++;
      } else {
        clearInterval(interval);
        
        // Finalize incident addition
        const sectorInfo = SECTORS[sector];
        // Calculate coordinate around sector center with random offset
        const theta = Math.random() * 2 * Math.PI;
        const distance = Math.random() * (sectorInfo.radius * 0.5); // Close to sector core
        const lat = parseFloat((sectorInfo.lat + distance * Math.sin(theta)).toFixed(6));
        const lng = parseFloat((sectorInfo.lng + distance * Math.cos(theta)).toFixed(6));

        const newIncident = {
          id: `CR-2026-${String(db.length + 1).padStart(4, '0')}`,
          category: cat,
          type: type,
          timestamp: new Date().toISOString(),
          latitude: lat,
          longitude: lng,
          sector: sector,
          severity: severity,
          status: 'Open',
          officerAssigned: OFFICERS[Math.floor(Math.random() * OFFICERS.length)],
          description: desc
        };

        // Inject new crime record
        db.unshift(newIncident);
        addIncidentToFeed(newIncident, true);
        
        // Reset and close modal
        closeModal();

        // Apply filters automatically to view the category and sector reported
        activeFilters.category = cat;
        filterCategory.value = cat;
        activeFilters.sector = sector;
        filterSector.value = sector;
        updateDashboard();

        // Pan map directly to the reported crime location and open popup
        setTimeout(() => {
          map.setView([lat, lng], 14);
          // Find corresponding marker and trigger click popup
          markersLayer.eachLayer(layer => {
            if (layer.getLatLng && layer.getLatLng().lat === lat && layer.getLatLng().lng === lng) {
              layer.openPopup();
            }
          });
        }, 800);
      }
    }, 850);
  });

  // --- Start Up Boot Sequences ---
  initMap();
  initCharts();
  initLiveFeed();
  updateDashboard();
  startSimulation();
});
