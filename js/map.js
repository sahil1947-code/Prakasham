// YAMA-NET Leaflet Map Integration - ADVANCED VERSION
import { stateManager } from './state.js';

// ======================
// CUSTOM ICONS LIBRARY
// ======================
const IconLibrary = {
  incident: L.icon({
    iconUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23ef4444"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  }),
  target: L.icon({
    iconUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23f59e0b"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm4.59-12.42L10 14.17l-2.59-2.58L6 13l4 4 8-8z"/></svg>',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  }),
  supply: L.icon({
    iconUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%238b5cf6"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>',
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28]
  }),
  police: L.icon({
    iconUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%230ea5e9"><path d="M12 2l-5.5 9h11L12 2zm0 3.84L13.93 9h-3.87L12 5.84zM17.5 10c-.83 0-1.5.67-1.5 1.5v3c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-3c0-.83-.67-1.5-1.5-1.5zm-11 0c-.83 0-1.5.67-1.5 1.5v3c0 .83.67 1.5 1.5 1.5S8 15.33 8 14.5v-3C8 10.67 7.33 10 6.5 10zM12 12c-1.94 0-3.5 1.56-3.5 3.5S10.06 19 12 19s3.5-1.56 3.5-3.5S13.94 12 12 12z"/></svg>',
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36]
  }),
  warning: L.icon({
    iconUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23dc2626"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>',
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36]
  }),
  safe: L.icon({
    iconUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%2310b981"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  })
};

// ======================
// PRE-DEFINED ZONES
// ======================
const DemoZones = [
  {
    type: 'circle',
    center: [28.6139, 77.2090],
    radius: 2000,
    color: '#ef4444',
    fillColor: '#ef4444',
    fillOpacity: 0.3,
    weight: 3,
    dashArray: '10, 5',
    name: 'High-Risk Zone - Central Delhi',
    description: 'Restricted area under surveillance'
  },
  {
    type: 'polygon',
    coordinates: [
      [28.6189, 77.2390],
      [28.6089, 77.2490],
      [28.6039, 77.2290],
      [28.6139, 77.2190]
    ],
    color: '#0ea5e9',
    fillColor: '#0ea5e9',
    fillOpacity: 0.2,
    weight: 3,
    name: 'Search Operation Area',
    description: 'Active investigation ongoing'
  },
  {
    type: 'rectangle',
    bounds: [
      [28.6239, 77.2000],
      [28.6039, 77.2200]
    ],
    color: '#10b981',
    fillColor: '#10b981',
    fillOpacity: 0.15,
    weight: 3,
    name: 'Safe Zone - Police Station',
    description: 'Secure area with emergency services'
  }
];

export class MapHandler {
  constructor(elementId, center = [22.5937, 78.9629], zoom = 5) {
    this.elementId = elementId;
    this.center = center;
    this.zoom = zoom;
    this.map = null;
    this.demoMarkers = [];
    
    // Layers
    this.incidentsLayer = L.markerClusterGroup();
    this.entitiesLayer = L.markerClusterGroup();
    this.threatZonesLayer = L.layerGroup();
    this.supplyChainLayer = L.layerGroup();
    this.demoZonesLayer = L.layerGroup();
    this.heatmapLayer = null;
    this.drawnItems = new L.FeatureGroup();
    
    this.init();
  }

  init() {
    const mapEl = document.getElementById(this.elementId);
    if (!mapEl) return;

    // Initialize Leaflet map
    this.map = L.map(this.elementId, {
      zoomControl: true,
      maxBounds: [[5.0, 60.0], [40.0, 100.0]]
    }).setView(this.center, this.zoom);

    // Dark Map tile layer from CartoDB
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 18
    }).addTo(this.map);

    // Add layers to map
    this.incidentsLayer.addTo(this.map);
    this.entitiesLayer.addTo(this.map);
    this.threatZonesLayer.addTo(this.map);
    this.supplyChainLayer.addTo(this.map);
    this.demoZonesLayer.addTo(this.map);
    this.drawnItems.addTo(this.map);

    // Add Fullscreen control
    this.map.addControl(new L.Control.Fullscreen({
      title: {
        'false': 'Full Screen',
        'true': 'Exit Full Screen'
      }
    }));

    // Add Draw control with enhanced options
    this.map.addControl(new L.Control.Draw({
      position: 'topright',
      draw: {
        polygon: {
          allowIntersection: false,
          showArea: true,
          drawError: {
            color: '#ef4444',
            timeout: 1000
          },
          shapeOptions: {
            color: '#0ea5e9',
            weight: 3,
            fillOpacity: 0.2
          }
        },
        polyline: {
          shapeOptions: {
            color: '#8b5cf6',
            weight: 4
          }
        },
        rectangle: {
          shapeOptions: {
            color: '#10b981',
            fillOpacity: 0.2
          }
        },
        circle: {
          shapeOptions: {
            color: '#f59e0b',
            fillOpacity: 0.2
          }
        },
        marker: {
          icon: IconLibrary.police
        },
        circlemarker: false
      },
      edit: {
        featureGroup: this.drawnItems,
        remove: true
      }
    }));

    // Handle draw events
    this.map.on(L.Draw.Event.CREATED, (e) => {
      const layer = e.layer;
      
      // Add popup to drawn item
      const type = e.layerType;
      layer.bindPopup(`
        <div style="color: #e2e8f0; font-family: Inter, sans-serif;">
          <h4 style="margin:0 0 8px 0; color: #00c2d4; font-weight:700;">
            ${type.charAt(0).toUpperCase() + type.slice(1)} Added
          </h4>
          <p style="margin:0; font-size:12px; color:#94a3b8;">
            Right-click to edit or delete this shape.
          </p>
        </div>
      `, { maxWidth: 300 });
      
      this.drawnItems.addLayer(layer);
    });

    // Create enhanced legend
    this.createLegend();

    // Add demo elements
    this.addDemoZones();
    this.addDemoMarkers();

    // Initial render of data points
    this.updateData();
    
    // Bind stateManager hooks
    stateManager.on('newAlert', () => this.updateData());
    stateManager.on('newIncident', () => this.updateData());
    stateManager.on('alertChange', () => this.updateData());
  }

  // ======================
  // DEMO ZONES & MARKERS
  // ======================
  addDemoZones() {
    DemoZones.forEach(zone => {
      let layer;
      
      if (zone.type === 'circle') {
        layer = L.circle(zone.center, {
          radius: zone.radius,
          color: zone.color,
          fillColor: zone.fillColor,
          fillOpacity: zone.fillOpacity,
          weight: zone.weight,
          dashArray: zone.dashArray
        });
      } else if (zone.type === 'polygon') {
        layer = L.polygon(zone.coordinates, {
          color: zone.color,
          fillColor: zone.fillColor,
          fillOpacity: zone.fillOpacity,
          weight: zone.weight
        });
      } else if (zone.type === 'rectangle') {
        layer = L.rectangle(zone.bounds, {
          color: zone.color,
          fillColor: zone.fillColor,
          fillOpacity: zone.fillOpacity,
          weight: zone.weight
        });
      }

      if (layer) {
        layer.bindPopup(`
          <div style="color: #e2e8f0; font-family: Inter, sans-serif; min-width: 200px;">
            <h4 style="margin:0 0 8px 0; color: ${zone.color}; font-weight:700;">
              📍 ${zone.name}
            </h4>
            <p style="margin:0; font-size:12px; line-height:1.5;">
              ${zone.description}
            </p>
            <div style="margin-top:10px; padding-top:10px; border-top:1px solid #334155; font-size:10px; color:#94a3b8;">
              Type: ${zone.type.toUpperCase()}
            </div>
          </div>
        `, { maxWidth: 320 });
        
        this.demoZonesLayer.addLayer(layer);
      }
    });
  }

  addDemoMarkers() {
    // Add some custom demo markers
    const demoMarkerData = [
      {
        coords: [28.6139, 77.2090],
        icon: IconLibrary.warning,
        title: '⚠️ Active Alert',
        content: 'Suspicious activity reported. Multiple units on scene.',
        image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=200&fit=crop'
      },
      {
        coords: [28.6239, 77.2290],
        icon: IconLibrary.police,
        title: '🚓 Police Checkpoint',
        content: 'Mobile checkpoint established. All vehicles being screened.',
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=200&fit=crop'
      },
      {
        coords: [28.6039, 77.2190],
        icon: IconLibrary.safe,
        title: '✅ Safe Zone',
        content: 'Emergency assembly point. Medical and security staff present.',
        image: 'https://images.unsplash.com/photo-1516387938699-a93567ec168e?w=400&h=200&fit=crop'
      }
    ];

    demoMarkerData.forEach(data => {
      const marker = L.marker(data.coords, { icon: data.icon });
      
      const richPopupContent = `
        <div style="color: #e2e8f0; font-family: Inter, sans-serif; min-width: 280px;">
          <img src="${data.image}" alt="${data.title}" style="width: 100%; height: 120px; object-fit: cover; border-radius: 6px; margin-bottom: 10px;">
          <h4 style="margin:0 0 8px 0; color: var(--accent-cyan); font-weight:700; font-size:14px;">
            ${data.title}
          </h4>
          <p style="margin:0; font-size:12px; line-height:1.5; color:#cbd5e1;">
            ${data.content}
          </p>
          <div style="margin-top:12px; padding-top:10px; border-top:1px solid #334155; display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:10px; color:#94a3b8;">Lat: ${data.coords[0].toFixed(4)}, Lng: ${data.coords[1].toFixed(4)}</span>
            <span style="font-size:10px; color:#10b981; font-weight:600;">STATUS: ACTIVE</span>
          </div>
        </div>
      `;

      marker.bindPopup(richPopupContent, { maxWidth: 320 });
      this.demoMarkers.push(marker);
      this.entitiesLayer.addLayer(marker);
    });
  }

  // ======================
  // ENHANCED LEGEND
  // ======================
  createLegend() {
    const legend = L.control({ position: 'bottomright' });
    
    legend.onAdd = () => {
      const div = L.DomUtil.create('div', 'map-legend');
      div.innerHTML = `
        <div style="background: rgba(13, 16, 22, 0.95); border: 1px solid #334155; border-radius: 8px; padding: 14px; min-width: 200px;">
          <h4 style="margin:0 0 12px 0; color: #e2e8f0; font-size: 13px; font-weight: 700; border-bottom: 1px solid #334155; padding-bottom:8px;">
            🗺️ MAP LEGEND
          </h4>
          <div style="font-size: 11px; color: #94a3b8; display:flex; flex-direction:column; gap:8px;">
            
            <div style="display: flex; align-items: center; gap:10px;">
              <span style="width: 16px; height: 16px; background: #ef4444; border-radius: 50%; display: inline-block;"></span>
              <span>Incident / Alert</span>
            </div>
            
            <div style="display: flex; align-items: center; gap:10px;">
              <span style="width: 16px; height: 16px; background: #f59e0b; border-radius: 50%; display: inline-block;"></span>
              <span>Tracked Target</span>
            </div>
            
            <div style="display: flex; align-items: center; gap:10px;">
              <span style="width: 16px; height: 16px; background: #8b5cf6; border-radius: 50%; display: inline-block;"></span>
              <span>Supply Chain Node</span>
            </div>
            
            <div style="display: flex; align-items: center; gap:10px;">
              <span style="width: 16px; height: 16px; background: #0ea5e9; border-radius: 50%; display: inline-block;"></span>
              <span>Police / Emergency</span>
            </div>
            
            <div style="display: flex; align-items: center; gap:10px;">
              <span style="width: 30px; height: 4px; background: #8b5cf6; display: inline-block; border-radius: 2px;"></span>
              <span>Trafficking Route</span>
            </div>
            
            <div style="margin-top:8px; padding-top:8px; border-top:1px solid #334155;">
              <strong style="color:#e2e8f0; display:block; margin-bottom:6px;">ZONES:</strong>
              
              <div style="display: flex; align-items: center; gap:10px; margin-top:4px;">
                <span style="width:16px; height:16px; border:2px dashed #ef4444; background: rgba(239,68,68,0.2); border-radius:50%; display:inline-block;"></span>
                <span>High-Risk Zone</span>
              </div>
              
              <div style="display: flex; align-items: center; gap:10px; margin-top:4px;">
                <span style="width:16px; height:16px; border:2px solid #0ea5e9; background: rgba(14,165,233,0.2); display:inline-block;"></span>
                <span>Search Operation</span>
              </div>
              
              <div style="display: flex; align-items: center; gap:10px; margin-top:4px;">
                <span style="width:16px; height:16px; border:2px solid #10b981; background: rgba(16,185,129,0.2); display:inline-block;"></span>
                <span>Safe Zone</span>
              </div>
            </div>
            
          </div>
        </div>
      `;
      return div;
    };

    legend.addTo(this.map);
  }

  // ======================
  // DATA UPDATE
  // ======================
  updateData() {
    if (!this.map) return;
    
    // Clear existing points
    this.incidentsLayer.clearLayers();
    this.threatZonesLayer.clearLayers();
    this.supplyChainLayer.clearLayers();
    
    // Collect heatmap data
    const heatPoints = [];

    // 1. Plot Incidents (Custom icons with clustering)
    stateManager.incidents.forEach(inc => {
      heatPoints.push([inc.location[0], inc.location[1], inc.severity === 'CRITICAL' ? 1.0 : 0.5]);
      
      const marker = L.marker(inc.location, { icon: IconLibrary.incident });
      
      const popupContent = `
        <div style="color: #e2e8f0; font-family: Inter, sans-serif; min-width: 240px;">
          <h4 style="margin:0 0 10px 0; color: #ef4444; font-size:15px; font-weight:700;">
            🔴 INCIDENT: ${inc.title}
          </h4>
          <p style="margin:0 0 10px 0; font-size:12px; line-height:1.5;">
            ${inc.description}
          </p>
          <div style="display:flex; justify-content:space-between; font-size:11px; color:#94a3b8;">
            <span>Severity: <strong style="color:${inc.severity === 'CRITICAL' ? '#ef4444' : '#f59e0b'}">${inc.severity}</strong></span>
            <span>Region: ${inc.state_code}</span>
          </div>
          ${inc.linked_entities.length > 0 ? `<div style="margin-top:10px; padding-top:10px; border-top:1px solid #334155; font-size:10px;">Linked Targets: ${inc.linked_entities.length}</div>` : ''}
        </div>
      `;
      
      marker.bindPopup(popupContent, { maxWidth: 320 });
      this.incidentsLayer.addLayer(marker);
    });

    // Add heatmap
    if (heatPoints.length > 0) {
      if (this.heatmapLayer) {
        this.map.removeLayer(this.heatmapLayer);
      }
      this.heatmapLayer = L.heatLayer(heatPoints, {
        radius: 60,
        blur: 40,
        maxZoom: 12,
        max: 1.0,
        gradient: { 0.4: '#f59e0b', 0.65: '#ef4444', 1: '#dc2626' }
      }).addTo(this.map);
    }

    // 2. Plot Threat Zones
    stateManager.threatRadar.zones.forEach(zone => {
      heatPoints.push([zone.location[0], zone.location[1], zone.threat_score]);
      
      const circleZone = L.circle(zone.location, {
        radius: 40000,
        color: '#ef4444',
        fillColor: '#ef4444',
        fillOpacity: 0.18,
        weight: 3,
        dashArray: '6, 6'
      });
      
      const popupContent = `
        <div style="color: #e2e8f0; font-family: Inter, sans-serif; min-width:240px;">
          <h4 style="margin:0 0 10px 0; color: #ef4444; font-size:15px; font-weight:700;">
            ⚠️ THREAT ZONE DETECTED
          </h4>
          <strong style="font-size:13px; display:block; margin-bottom:8px;">
            ${zone.zone_name}
          </strong>
          <div style="margin-bottom:8px;">
            <span style="font-size:11px; color:#94a3b8;">Threat Type:</span>
            <strong style="font-size:12px; color:#e2e8f0; display:block;">
              ${zone.threat_type}
            </strong>
          </div>
          <div style="margin-bottom:10px;">
            <span style="font-size:11px; color:#94a3b8;">Threat Probability:</span>
            <strong style="font-size:14px; color:#ef4444;">
              ${(zone.threat_score * 100).toFixed(0)}%
            </strong>
            <div style="background: rgba(239,68,68,0.2); border-radius:4px; height:8px; overflow:hidden; margin-top:4px;">
              <div style="width:${zone.threat_score * 100}%; height:100%; background: linear-gradient(90deg, #f59e0b, #ef4444);"></div>
            </div>
          </div>
          <p style="margin:0; font-size:10px; color:#94a3b8;">
            Predicted Window: Next ${zone.predicted_window}
          </p>
        </div>
      `;
      
      circleZone.bindPopup(popupContent, { maxWidth: 300 });
      this.threatZonesLayer.addLayer(circleZone);
    });

    // 3. Plot Narcotics Routes
    const chain = stateManager.narcoticsSupplyChain;
    if (chain && chain.nodes && chain.nodes.length > 1) {
      const pathCoords = chain.nodes.map(n => n.location);
      const polyline = L.polyline(pathCoords, {
        color: '#8b5cf6',
        weight: 5,
        opacity: 0.85,
        dashArray: '12, 8'
      });
      
      const popupContent = `
        <div style="color: #e2e8f0; font-family: Inter, sans-serif; min-width:260px;">
          <h4 style="margin:0 0 10px 0; color: #8b5cf6; font-size:15px; font-weight:700;">
            📦 TRAFFICKING CHANNEL
          </h4>
          <strong style="font-size:13px; display:block; margin-bottom:8px;">
            ${chain.substance}
          </strong>
          <p style="margin:0 0 8px 0; font-size:12px;">
            Status: <strong style="color:#10b981;">ACTIVE PIPELINE</strong>
          </p>
          <div style="font-size:11px; color:#94a3b8;">
            <p style="margin:3px 0;">Origin: <strong style="color:#e2e8f0;">${chain.nodes[0].name}</strong></p>
            <p style="margin:3px 0;">Destination: <strong style="color:#e2e8f0;">${chain.nodes[chain.nodes.length - 1].name}</strong></p>
          </div>
        </div>
      `;
      
      polyline.bindPopup(popupContent, { maxWidth: 320 });
      this.supplyChainLayer.addLayer(polyline);
      
      // Plot node markers
      chain.nodes.forEach(node => {
        const marker = L.marker(node.location, { icon: IconLibrary.supply });
        
        marker.bindPopup(`
          <div style="color: #e2e8f0; font-family: Inter, sans-serif; min-width:200px;">
            <strong style="color:#8b5cf6; font-size:14px; display:block; margin-bottom:6px;">
              ${node.name}
            </strong>
            <span style="font-size:11px; color:#94a3b8;">
              Role: <strong style="color:#e2e8f0;">${node.role}</strong>
            </span>
          </div>
        `, { maxWidth: 240 });
        
        this.supplyChainLayer.addLayer(marker);
      });
    }
  }

  // ======================
  // LAYER TOGGLE
  // ======================
  toggleLayer(layerName, visible) {
    if (!this.map) return;
    
    const layerMap = {
      'incidents': this.incidentsLayer,
      'entities': this.entitiesLayer,
      'zones': this.threatZonesLayer,
      'routes': this.supplyChainLayer,
      'demo-zones': this.demoZonesLayer
    };

    const layer = layerMap[layerName];
    if (layer) {
      if (visible) {
        this.map.addLayer(layer);
      } else {
        this.map.removeLayer(layer);
      }
    }
  }

  // ======================
  // UTILITY
  // ======================
  resize() {
    if (this.map) {
      this.map.invalidateSize();
    }
  }
}
