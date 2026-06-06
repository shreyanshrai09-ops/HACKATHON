import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, Navigation, Compass, ShieldAlert, AlertCircle, 
  CloudRain, Clock, Activity, TrendingUp, RefreshCw, BarChart2,
  Sliders, Eye, Info, Check, HelpCircle, Send, Car, Moon, 
  DollarSign, Leaf, Shield, Trophy, Star, Zap
} from 'lucide-react';
import GamificationPanel from '../GamificationPanel/GamificationPanel';
import './TrafficMap.css';

// Default center coordinates (Ahmedabad/Gandhinagar region)
const DEFAULT_CENTER = { lat: 23.2323, lng: 72.6366 };

// Mock landmarks for autocomplete & routing
const MOCK_LANDMARKS = [
  { name: 'Ahmedabad Airport', lat: 23.0734, lng: 72.6266, x: 180, y: 110, desc: 'International Terminal' },
  { name: 'Swarrnim University', lat: 23.2323, lng: 72.6366, x: 480, y: 360, desc: 'Main Tech Campus' },
  { name: 'Sardar Patel Ring Road', lat: 23.0300, lng: 72.5800, x: 320, y: 220, desc: 'Outer Belt Expressway' },
  { name: 'Science City Junction', lat: 23.0772, lng: 72.5000, x: 120, y: 290, desc: 'AI Innovation Hub' },
  { name: 'Downtown Central', lat: 23.0225, lng: 72.5714, x: 620, y: 140, desc: 'Metropolitan Business District' },
  { name: 'Metro Trade Plaza', lat: 23.0120, lng: 72.6010, x: 380, y: 410, desc: 'Transit Interchange HUB' },
];

const MOCK_HOTSPOTS = [
  { id: 1, lat: 23.2423, lng: 72.6466, x: 280, y: 150, type: 'accident', title: 'Vehicle Collision', desc: 'Left lane blocked on Ring Rd. Delays expected.', severity: 'danger', delay_minutes: 12, suggested_route: 'Science City Elevated Bypass' },
  { id: 2, lat: 23.2215, lng: 72.6250, x: 420, y: 320, type: 'construction', title: 'Roadwork Ahead', desc: 'Bridge expansion project. Speed limit 30km/h.', severity: 'warning', delay_minutes: 6, suggested_route: 'Sardar Patel Western Connector' },
  { id: 3, lat: 23.2390, lng: 72.6180, x: 550, y: 180, type: 'weather', title: 'Water Accumulation', desc: 'Flash logging reported. Drive with caution.', severity: 'warning', delay_minutes: 8, suggested_route: 'Metropolitan Elevated Bypass' },
  { id: 4, lat: 23.2180, lng: 72.6500, x: 680, y: 280, type: 'congestion', title: 'Gridlock Warning', desc: 'Heavy bottleneck queue near branch junctions.', severity: 'danger', delay_minutes: 15, suggested_route: 'Outer Ring Road West Exit' },
];

// Offline fallback mock databases for complete frontend coverage
const FALLBACK_PARKING = [
  { name: "Swarrnim Campus Parking", available_spaces: 48, total_spaces: 100, distance_meters: 250, cost_per_hour: 20, walking_time_minutes: 3, lat: 23.2323, lng: 72.6366 },
  { name: "Downtown Trade Garage", available_spaces: 12, total_spaces: 150, distance_meters: 600, cost_per_hour: 50, walking_time_minutes: 8, lat: 23.2225, lng: 72.5714 },
  { name: "Sardar Patel Transit Parking", available_spaces: 120, total_spaces: 200, distance_meters: 450, cost_per_hour: 15, walking_time_minutes: 5, lat: 23.0300, lng: 72.5800 },
  { name: "Science City Plaza Ground", available_spaces: 3, total_spaces: 80, distance_meters: 800, cost_per_hour: 30, walking_time_minutes: 10, lat: 23.0772, lng: 72.5000 },
  { name: "Metro Interchange Facility", available_spaces: 85, total_spaces: 300, distance_meters: 150, cost_per_hour: 10, walking_time_minutes: 2, lat: 23.0120, lng: 72.6010 }
];

const FALLBACK_WEATHER = {
  condition: "Rainy",
  description: "Monsoon showers active",
  temp_c: 28.5,
  visibility_m: 4500,
  flood_risk: "Moderate",
  delay_percentage: 25,
  alerts: ["Rain Alert: Wet roadways. Brake safety index degraded."],
  traffic_impact: "Heavy monsoon rain expected. Travel time may increase by 25%."
};

const FALLBACK_POLLUTION = {
  daily: { co2_kg: 342.5, fuel_waste_liters: 145.2, idling_seconds: 43200, reduction_kg: 120.4 },
  weekly: { co2_kg: 2430.2, fuel_waste_liters: 1030.8, idling_seconds: 302400, reduction_kg: 840.6 },
  monthly: { co2_kg: 10540.8, fuel_waste_liters: 4466.5, idling_seconds: 1296000, reduction_kg: 3650.0 }
};

export default function TrafficMap() {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const trafficLayerRef = useRef(null);
  const circleRef = useRef(null);
  const directionsRendererRef = useRef(null);
  const markersRef = useRef([]);
  const emergencyLineRef = useRef(null);
  const twinCarMarkersRef = useRef([]);
  const wsRef = useRef(null);

  // API Config State
  const [apiKey] = useState(() => {
    return import.meta.env.VITE_GOOGLE_MAPS_API_KEY || import.meta.env.GOOGLE_MAPS_API_KEY || '';
  });

  const [isDemoMode, setIsDemoMode] = useState(!apiKey);
  const [mapLoaded, setMapLoaded] = useState(false);
  
  // Controls
  const [useTraffic, setUseTraffic] = useState(true);
  const [selectedRadius, setSelectedRadius] = useState(5000); 
  
  // Routing fields
  const [sourceText, setSourceText] = useState('');
  const [destText, setDestText] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [sourceDropdown, setSourceDropdown] = useState([]);
  const [destDropdown, setDestDropdown] = useState([]);
  const [showSourceOpts, setShowSourceOpts] = useState(false);
  const [showDestOpts, setShowDestOpts] = useState(false);

  // Routing Modes & Info (Fastest, Eco, Safety, Night)
  const [routeMode, setRouteMode] = useState('fastest');
  const [routeInfo, setRouteInfo] = useState(null);

  // Platform Feature States
  const [activeTab, setActiveTab] = useState('predictions');
  const [alternateRoute, setAlternateRoute] = useState(null);
  const [liveTrafficScore, setLiveTrafficScore] = useState(78);
  const [congestionIndex, setCongestionIndex] = useState(32);
  const [estimatedDelay, setEstimatedDelay] = useState(4);
  const [activeRouteText, setActiveRouteText] = useState('Science City Bypass');
  const [isApiOffline, setIsApiOffline] = useState(true);

  // Feature specific fields
  const [forecastPeriod, setForecastPeriod] = useState('15m');
  const [incidents, setIncidents] = useState(MOCK_HOTSPOTS);
  const [parkingSpots, setParkingSpots] = useState(FALLBACK_PARKING);
  const [parkingSort, setParkingSort] = useState('nearest');
  const [weatherInfo, setWeatherInfo] = useState(FALLBACK_WEATHER);
  const [pollutionPeriod, setPollutionPeriod] = useState('daily');
  const [pollutionData, setPollutionData] = useState(FALLBACK_POLLUTION);
  const [personalImpact, setPersonalImpact] = useState({ minutes_saved: 185, fuel_saved_liters: 42.5, money_saved_inr: 3800, co2_reduced_kg: 98.2 });
  
  // Commute Planner
  const [commuteOfficeTime, setCommuteOfficeTime] = useState('09:00');
  const [commuteMeetingTime, setCommuteMeetingTime] = useState('11:00');
  const [commuteResult, setCommuteResult] = useState(null);

  // AI Chat Assistant
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { sender: 'ai', text: 'Hello! I am the TrafficSense Assistant. Ask me anything about local Ahmedabad routes, congestion causes, weather updates, or parking locations.' }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  // Emergencies & Twin Simulation
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [digitalTwinActive, setDigitalTwinActive] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Google Maps elements
  const sourceInputRef = useRef(null);
  const destInputRef = useRef(null);

  // Trigger Toast alerts
  const showToast = useCallback((msg, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  }, []);

  // 1. Google Maps JS API script loader
  useEffect(() => {
    if (!apiKey || apiKey === 'AIzaSyYourNewKeyHere' || apiKey.includes('YOUR_')) {
      setIsDemoMode(true);
      setMapLoaded(true);
      return;
    }

    if (window.google && window.google.maps) {
      setMapLoaded(true);
      setIsDemoMode(false);
      return;
    }

    window.gm_authFailure = () => {
      console.warn("Google Maps auth failure. Reverting to interactive SVG fallback map.");
      setIsDemoMode(true);
      setMapLoaded(true);
    };

    const scriptId = 'google-maps-script';
    let script = document.getElementById(scriptId);

    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,visualization&v=weekly`;
      script.async = true;
      script.defer = true;
      script.onload = () => setMapLoaded(true);
      script.onerror = () => {
        setIsDemoMode(true);
        setMapLoaded(true);
      };
      document.head.appendChild(script);
    } else {
      setMapLoaded(true);
    }

    return () => {
      window.gm_authFailure = null;
    };
  }, [apiKey]);

  // 2. Google Maps API Map Initialization
  useEffect(() => {
    if (isDemoMode || !mapLoaded || !mapRef.current || !window.google) return;

    try {
      const mapOptions = {
        center: DEFAULT_CENTER,
        zoom: 13,
        styles: darkMapStyle,
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: false,
        scaleControl: true,
        streetViewControl: false,
        rotateControl: true,
        fullscreenControl: true
      };

      const map = new window.google.maps.Map(mapRef.current, mapOptions);
      mapInstanceRef.current = map;

      // Initialize Traffic Layer
      const trafficLayer = new window.google.maps.TrafficLayer();
      trafficLayerRef.current = trafficLayer;
      if (useTraffic) {
        trafficLayer.setMap(map);
      }

      // Initialize Directions Renderer
      const directionsRenderer = new window.google.maps.DirectionsRenderer({
        map: map,
        suppressMarkers: false,
        polylineOptions: {
          strokeColor: '#FF9F1C',
          strokeOpacity: 0.85,
          strokeWeight: 6
        }
      });
      directionsRendererRef.current = directionsRenderer;

      // Draw Radius Circle
      const radiusCircle = new window.google.maps.Circle({
        map: map,
        center: DEFAULT_CENTER,
        radius: selectedRadius,
        strokeColor: '#FF9F1C',
        strokeOpacity: 0.35,
        strokeWeight: 1.5,
        fillColor: '#FF9F1C',
        fillOpacity: 0.04
      });
      circleRef.current = radiusCircle;

      detectUserLocation(false);
      renderHotspots(map);
      initGoogleAutocompletes();

    } catch (err) {
      console.warn("Google Map initialization failed, falling back to Demo Mode:", err);
      setIsDemoMode(true);
    }
  }, [mapLoaded, isDemoMode]);

  // Handle traffic layer toggles
  useEffect(() => {
    if (trafficLayerRef.current && mapInstanceRef.current && !isDemoMode) {
      trafficLayerRef.current.setMap(useTraffic ? mapInstanceRef.current : null);
    }
  }, [useTraffic, isDemoMode]);

  // Handle radius circle updates
  useEffect(() => {
    if (circleRef.current && !isDemoMode) {
      circleRef.current.setRadius(selectedRadius);
    }
  }, [selectedRadius, isDemoMode]);

  // Autocomplete using Google Places API
  const initGoogleAutocompletes = () => {
    if (!window.google || !window.google.maps.places || isDemoMode) return;

    try {
      const options = {
        fields: ['formatted_address', 'geometry'],
        strictBounds: false
      };

      if (sourceInputRef.current) {
        const sourceAutocomplete = new window.google.maps.places.Autocomplete(sourceInputRef.current, options);
        sourceAutocomplete.addListener('place_changed', () => {
          const place = sourceAutocomplete.getPlace();
          if (place.geometry) {
            setSourceText(place.formatted_address || '');
          }
        });
      }

      if (destInputRef.current) {
        const destAutocomplete = new window.google.maps.places.Autocomplete(destInputRef.current, options);
        destAutocomplete.addListener('place_changed', () => {
          const place = destAutocomplete.getPlace();
          if (place.geometry) {
            setDestText(place.formatted_address || '');
          }
        });
      }
    } catch (e) {
      console.warn("Google Places Autocomplete setup failed:", e);
    }
  };

  // Google Maps Hotspot Markers
  const renderHotspots = (map) => {
    if (isDemoMode) return;
    markersRef.current.forEach(m => m.setMap(null));
    markersRef.current = [];

    incidents.forEach(hot => {
      const marker = new window.google.maps.Marker({
        position: { lat: hot.lat, lng: hot.lng },
        map: map,
        title: hot.title,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          fillColor: hot.severity === 'danger' ? '#E63946' : '#FF9F1C',
          fillOpacity: 0.9,
          strokeColor: '#FFFFFF',
          strokeWeight: 1.5,
          scale: 8
        }
      });

      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="color: #111; font-family: sans-serif; padding: 4px;">
            <h5 style="margin: 0 0 4px 0; font-weight: bold; color: ${hot.severity === 'danger' ? '#E63946' : '#FF9F1C'}">${hot.title}</h5>
            <p style="margin: 0; font-size: 11px;">${hot.desc}</p>
          </div>
        `
      });

      marker.addListener('click', () => {
        infoWindow.open(map, marker);
      });

      markersRef.current.push(marker);
    });
  };

  // Geolocation trigger
  const detectUserLocation = (panTo = true) => {
    if (!navigator.geolocation) return;

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const loc = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        setCurrentLocation(loc);
        setIsLocating(false);

        if (!isDemoMode && mapInstanceRef.current) {
          if (panTo) {
            mapInstanceRef.current.panTo(loc);
            mapInstanceRef.current.setZoom(14);
          }
          if (circleRef.current) {
            circleRef.current.setCenter(loc);
          }
        }
      },
      () => {
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // 3. Fetch Platform Data from FastAPI Backend
  const loadPlatformData = useCallback(async () => {
    try {
      const weatherRes = await fetch("http://localhost:8000/api/weather");
      if (weatherRes.ok) {
        const wData = await weatherRes.json();
        setWeatherInfo(wData);
        setIsApiOffline(false);
      }

      const incidentRes = await fetch("http://localhost:8000/api/incidents");
      if (incidentRes.ok) {
        const incData = await incidentRes.json();
        const mapped = incData.map(inc => ({
          id: inc.id,
          lat: inc.latitude,
          lng: inc.longitude,
          x: inc.type === 'accident' ? 280 : inc.type === 'construction' ? 420 : inc.type === 'weather' ? 550 : 680,
          y: inc.type === 'accident' ? 150 : inc.type === 'construction' ? 320 : inc.type === 'weather' ? 180 : 280,
          type: inc.type,
          title: inc.title,
          desc: inc.desc,
          severity: inc.severity,
          impact_radius: inc.impact_radius_km,
          delay: inc.delay_minutes,
          suggested_route: inc.suggested_route
        }));
        setIncidents(mapped);
      }

      const parkingRes = await fetch(`http://localhost:8000/api/parking?sort_by=${parkingSort}`);
      if (parkingRes.ok) {
        const pkData = await parkingRes.json();
        setParkingSpots(pkData);
      }

      const pollutionRes = await fetch("http://localhost:8000/api/pollution");
      if (pollutionRes.ok) {
        const polData = await pollutionRes.json();
        const polMap = {};
        polData.forEach(p => {
          polMap[p.timeframe] = p;
        });
        setPollutionData(polMap);
      }

      const impactRes = await fetch("http://localhost:8000/api/personal-impact");
      if (impactRes.ok) {
        const impData = await impactRes.json();
        setPersonalImpact(impData);
      }

    } catch (e) {
      setIsApiOffline(true);
    }
  }, [parkingSort]);

  useEffect(() => {
    loadPlatformData();
  }, [loadPlatformData]);

  // 4. WebSocket setup
  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8000/ws/live");
    wsRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.event === "emergency_active") {
          setEmergencyActive(true);
          showToast(data.message, "danger");
        } else if (data.event === "emergency_deactivated") {
          setEmergencyActive(false);
          showToast(data.message, "info");
        } else {
          // Standard telemetry stream update
          if (data.emergency_override) {
            setEmergencyActive(true);
          }
        }
      } catch (e) {}
    };

    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, [showToast]);

  // 5. Emergency Corridor Trigger Simulation
  const handleEmergencyClick = async () => {
    const nextState = !emergencyActive;
    setEmergencyActive(nextState);

    // Call REST endpoint if online
    if (!isApiOffline) {
      try {
        await fetch("http://localhost:8000/api/emergency", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ active: nextState })
        });
      } catch (e) {}
    } else {
      // Mock emergency state toast message
      if (nextState) {
        showToast("🚨 Emergency Override: priority green corridor highlighted on SP Ring Road.", "danger");
        setLiveTrafficScore(100);
        setCongestionIndex(0);
        setEstimatedDelay(0);
      } else {
        showToast("Emergency corridor cleared. Normal AI scheduler routing active.", "info");
        setLiveTrafficScore(78);
        setCongestionIndex(32);
        setEstimatedDelay(4);
      }
    }
  };

  // 6. Route calculations depending on selected advanced route mode
  const calculateRoute = (e) => {
    if (e) e.preventDefault();

    const startNode = MOCK_LANDMARKS.find(l => l.name.toLowerCase() === sourceText.toLowerCase()) || MOCK_LANDMARKS[1];
    const endNode = MOCK_LANDMARKS.find(l => l.name.toLowerCase() === destText.toLowerCase()) || MOCK_LANDMARKS[0];
    
    const distanceVal = (Math.abs(startNode.x - endNode.x) + Math.abs(startNode.y - endNode.y)) / 45;
    const distance = `${distanceVal.toFixed(1)} km`;
    const baseMins = Math.round(distanceVal * 1.8);

    // Speed modifiers per selected routing mode
    let delayMins = Math.floor(2 + Math.random() * 5);
    let modeText = "Fastest Route";
    let fuelSaved = "0.0 L";
    let co2Saved = "0.0 kg";
    let safetyScore = 75;
    let litStatus = "Normal Lighting";

    if (routeMode === 'eco') {
      delayMins = Math.floor(6 + Math.random() * 4);
      modeText = "Eco-Friendly Route";
      fuelSaved = `${(distanceVal * 0.08).toFixed(1)} L`;
      co2Saved = `${(distanceVal * 0.08 * 2.3).toFixed(1)} kg`;
    } else if (routeMode === 'safety') {
      delayMins = Math.floor(4 + Math.random() * 5);
      modeText = "Women Safety Route Mode";
      safetyScore = 94;
      litStatus = "98% High-Lux Lighting (CCTV Monitored)";
    } else if (routeMode === 'night') {
      delayMins = Math.floor(3 + Math.random() * 4);
      modeText = "Night Travel Mode";
      litStatus = "Fully Lit Expressway (Emergency Svc active)";
    }

    const trafficTime = `${baseMins + delayMins} mins`;

    setEstimatedDelay(delayMins);
    const newCongestion = Math.max(10, Math.floor(25 + (Math.random() * 30) - (routeMode === 'eco' ? 12 : 0)));
    const newScore = Math.min(100, Math.floor(55 + (Math.random() * 20) + (routeMode === 'safety' ? 8 : 0)));
    setCongestionIndex(newCongestion);
    setLiveTrafficScore(newScore);

    // Alternate route suggestion when delay is significant
    if (delayMins >= 6) {
      const altSaveMins = Math.floor(delayMins * 0.7 + Math.random() * 4);
      setAlternateRoute({
        summary: routeMode === 'eco' ? 'Metropolitan Expressway (Low Emission)' : 'Science City Elevated Bypass',
        timeSaved: altSaveMins,
        condition: newCongestion > 50 ? 'Light Traffic' : 'Moderate Traffic'
      });
    } else {
      setAlternateRoute(null);
    }

    setRouteInfo({
      distance,
      normalTime: `${baseMins} mins`,
      trafficTime,
      delayMins,
      startAddr: startNode.name,
      endAddr: endNode.name,
      startNode,
      endNode,
      modeText,
      fuelSaved,
      co2Saved,
      safetyScore,
      lighting: litStatus,
      alternatives: [
        { summary: 'Sardar Patel Ring Road West', duration: `${baseMins + delayMins - 2} mins` },
        { summary: 'Metropolitan Elevated Bypass', duration: `${baseMins + delayMins + 3} mins` }
      ]
    });

    setActiveRouteText(startNode.name === 'Ahmedabad Airport' ? 'Expressway Link 1' : 'Outer Ring bypass');

    // Run Google directions if maps are initialized
    if (!isDemoMode && window.google && directionsRendererRef.current) {
      let origin = sourceText;
      let destination = destText;

      if (!origin && currentLocation) {
        origin = new window.google.maps.LatLng(currentLocation.lat, currentLocation.lng);
        setSourceText("Current Location");
      }

      if (!origin || !destination) return;

      const directionsService = new window.google.maps.DirectionsService();
      directionsService.route(
        {
          origin: origin,
          destination: destination,
          travelMode: window.google.maps.TravelMode.DRIVING,
          provideRouteAlternatives: true
        },
        (result, status) => {
          if (status === window.google.maps.DirectionsStatus.OK) {
            directionsRendererRef.current.setDirections(result);
          }
        }
      );
    }
  };

  // Trigger Autocomplete filters (Demo Mode)
  const handleInputChange = (text, type) => {
    if (type === 'source') {
      setSourceText(text);
      if (!text.trim()) {
        setSourceDropdown([]);
        setShowSourceOpts(false);
        return;
      }
      const filtered = MOCK_LANDMARKS.filter(item => 
        item.name.toLowerCase().includes(text.toLowerCase())
      );
      setSourceDropdown(filtered);
      setShowSourceOpts(filtered.length > 0);
    } else {
      setDestText(text);
      if (!text.trim()) {
        setDestDropdown([]);
        setShowDestOpts(false);
        return;
      }
      const filtered = MOCK_LANDMARKS.filter(item => 
        item.name.toLowerCase().includes(text.toLowerCase())
      );
      setDestDropdown(filtered);
      setShowDestOpts(filtered.length > 0);
    }
  };

  const handleSelectLandmark = (item, type) => {
    if (type === 'source') {
      setSourceText(item.name);
      setShowSourceOpts(false);
    } else {
      setDestText(item.name);
      setShowDestOpts(false);
    }
  };

  const handleUseCurrentLocation = () => {
    if (isDemoMode) {
      setSourceText("Swarrnim University");
    } else {
      detectUserLocation(true);
      setSourceText("Current Location");
    }
  };

  // 7. Calculate Commute departure time
  const handleCommuteSubmit = async (e) => {
    e.preventDefault();
    if (!isApiOffline) {
      try {
        const res = await fetch("http://localhost:8000/api/commute", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            office_time: commuteOfficeTime,
            meeting_time: commuteMeetingTime,
            preference: routeMode
          })
        });
        if (res.ok) {
          const data = await res.json();
          setCommuteResult(data);
          return;
        }
      } catch (err) {}
    }

    // Fallback Client Calculation
    try {
      const timeParts = commuteOfficeTime.split(":");
      const minutes = parseInt(timeParts[0]) * 60 + parseInt(timeParts[1]);
      const depMins = minutes - (routeMode === 'eco' ? 58 : 46);
      const hour = (Math.floor(depMins / 60)) % 24;
      const min = depMins % 60;
      const timeStr = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
      
      setCommuteResult({
        best_departure: timeStr,
        expected_traffic: routeMode === 'eco' || routeMode === 'night' ? 'Low' : 'Moderate',
        recommended_route: routeMode === 'safety' ? 'Downtown Central Police Corridor' : 'Science City Elevated Bypass'
      });
    } catch (e) {
      setCommuteResult({
        best_departure: "08:42",
        expected_traffic: "Moderate",
        recommended_route: "Sardar Patel Highway Ring Road"
      });
    }
  };

  // 8. Chat Messages Submit
  const handleSendChat = async (e) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatHistory(prev => [...prev, { sender: 'user', text: userMsg }]);
    setChatInput('');
    setIsTyping(true);

    if (!isApiOffline) {
      try {
        const res = await fetch("http://localhost:8000/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: userMsg })
        });
        if (res.ok) {
          const data = await res.json();
          setChatHistory(prev => [...prev, { sender: 'ai', text: data.reply }]);
          setIsTyping(false);
          return;
        }
      } catch (err) {}
    }

    // Falling back to local regex response rules
    setTimeout(() => {
      const lower = userMsg.toLowerCase();
      let reply = "I am currently monitoring the Ahmedabad traffic grid. Let me know if you need parking slots or safety routes.";
      
      if (lower.includes("why") && (lower.includes("traffic") || lower.includes("jam") || lower.includes("congestion"))) {
        reply = "Congestion is elevated by +12 mins on Ring Rd near junction 2 due to a vehicle collision blocking the left lane. Dynamic signals are bypassing flows.";
      } else if (lower.includes("fastest") || lower.includes("route") || lower.includes("bypass")) {
        reply = "The Science City Elevated Bypass is recommended. It has low density queues, bypassing the Bridge construction slowdowns.";
      } else if (lower.includes("leave") || lower.includes("departure") || lower.includes("depart")) {
        reply = "With monsoonal rain showers active, we advise departing 48 minutes prior to your commute arrival targets to account for wet runway speeds.";
      } else if (lower.includes("accident") || lower.includes("alert") || lower.includes("roadblock")) {
        reply = "A major Vehicle Collision (+12m delay) is reported on Ring Road. Also Bridge expansion roadworks (+6m delay) are active near sector 4.";
      } else if (lower.includes("weather") || lower.includes("rain")) {
        reply = `Active Weather: Monsoonal showers. Visibility is restricted to ${weatherInfo.visibility_m}m. Brakes may experience slip slides. Drive with caution!`;
      }
      
      setChatHistory(prev => [...prev, { sender: 'ai', text: reply }]);
      setIsTyping(false);
    }, 850);
  };

  // Sort parking spaces dynamically
  const sortedParking = [...parkingSpots].sort((a, b) => {
    if (parkingSort === 'nearest') return a.distance_meters - b.distance_meters;
    if (parkingSort === 'cheapest') return a.cost_per_hour - b.cost_per_hour;
    if (parkingSort === 'available') return b.available_spaces - a.available_spaces;
    return 0;
  });

  return (
    <section className="landing-section live-maps-section" id="live-maps-grid" style={{ scrollMarginTop: '100px' }}>
      
      {/* Real-time Toasts notifications */}
      <div className="toasts-alert-container" style={{ position: 'fixed', top: '90px', right: '20px', zIndex: 1000, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              className={`alert-row ${t.type === 'danger' ? 'danger' : 'warning'}`}
              style={{ width: '280px', boxShadow: '0 8px 30px rgba(0,0,0,0.5)', background: 'rgba(20,20,20,0.95)' }}
            >
              <AlertCircle size={16} className="alert-icon" />
              <div style={{ fontSize: '0.68rem', color: 'var(--text-primary)', textAlign: 'left' }}>{t.msg}</div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="section-intro">
        <span className="section-tag">Smart Mobility Platform</span>
        <h2 className="section-title">TrafficSense Navigation Hub</h2>
        <p className="section-desc">
          Plot dynamic safety pathways, query traffic incident logs, find available parking slots, and communicate with our AI assistant.
        </p>
      </div>

      <div className="maps-dashboard-container">
        {/* Floating Control Panel */}
        <div className="maps-control-hud card">
          <div className="hud-section-header">
            <Activity size={16} className="text-accent" />
            <span className="hud-section-title">Optimal Routing Engine</span>
          </div>

          {/* Location inputs */}
          <form className="route-form" onSubmit={calculateRoute}>
            <div className="input-group">
              <label>Source Location</label>
              <div className="input-field-wrapper">
                <MapPin size={14} className="input-icon" />
                <input 
                  type="text" 
                  ref={isDemoMode ? null : sourceInputRef}
                  placeholder={isDemoMode ? "e.g. Airport, Swarrnim..." : "Select start..."}
                  value={sourceText}
                  onChange={(e) => handleInputChange(e.target.value, 'source')}
                  onFocus={() => isDemoMode && sourceText && setShowSourceOpts(true)}
                  className="hud-input"
                />
                <button 
                  type="button" 
                  onClick={handleUseCurrentLocation}
                  className={`btn-current-loc ${isLocating ? 'locating' : ''}`}
                  title="Use Current Location"
                >
                  <Compass size={14} />
                </button>

                {isDemoMode && showSourceOpts && sourceDropdown.length > 0 && (
                  <div className="autocomplete-dropdown">
                    {sourceDropdown.map((item, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => handleSelectLandmark(item, 'source')}
                        className="autocomplete-option"
                      >
                        <div className="option-name">{item.name}</div>
                        <div className="option-desc">{item.desc}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="input-group">
              <label>Destination Location</label>
              <div className="input-field-wrapper">
                <Navigation size={14} className="input-icon" />
                <input 
                  type="text" 
                  ref={isDemoMode ? null : destInputRef}
                  placeholder={isDemoMode ? "e.g. Science, Central..." : "Select destination..."}
                  value={destText}
                  onChange={(e) => handleInputChange(e.target.value, 'dest')}
                  onFocus={() => isDemoMode && destText && setShowDestOpts(true)}
                  className="hud-input"
                />

                {isDemoMode && showDestOpts && destDropdown.length > 0 && (
                  <div className="autocomplete-dropdown">
                    {destDropdown.map((item, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => handleSelectLandmark(item, 'dest')}
                        className="autocomplete-option"
                      >
                        <div className="option-name">{item.name}</div>
                        <div className="option-desc">{item.desc}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* AI Routing Mode Selector cards */}
            <div className="route-options-selector">
              <div 
                className={`route-opt-card ${routeMode === 'fastest' ? 'active' : ''}`}
                onClick={() => setRouteMode('fastest')}
              >
                <div className="opt-card-header">
                  <Clock size={12} className="text-accent" />
                  <span>Fastest</span>
                </div>
                <div className="opt-card-metric">Min ETA</div>
              </div>

              <div 
                className={`route-opt-card ${routeMode === 'eco' ? 'active' : ''}`}
                onClick={() => setRouteMode('eco')}
              >
                <div className="opt-card-header">
                  <Leaf size={12} className="text-green" />
                  <span>Eco-Friendly</span>
                </div>
                <div className="opt-card-metric">CO2 savings</div>
              </div>

              <div 
                className={`route-opt-card ${routeMode === 'safety' ? 'active' : ''}`}
                onClick={() => setRouteMode('safety')}
              >
                <div className="opt-card-header">
                  <Shield size={12} className="text-green" />
                  <span>Women Safety</span>
                </div>
                <div className="opt-card-metric">High-Lux path</div>
              </div>

              <div 
                className={`route-opt-card ${routeMode === 'night' ? 'active' : ''}`}
                onClick={() => setRouteMode('night')}
              >
                <div className="opt-card-header">
                  <Moon size={12} className="text-accent" />
                  <span>Night Mode</span>
                </div>
                <div className="opt-card-metric">Secure zones</div>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-calc-route" style={{ marginTop: '12px', width: '100%' }}>
              Calculate Route Mode
            </button>
          </form>

          {/* Expanded Route Meta readouts */}
          {/* Alternate Route Suggestion Banner */}
          {alternateRoute && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0 }}
              className="alternate-route-banner"
            >
              <div className="alt-banner-header">
                <TrendingUp size={13} style={{ color: 'var(--signal-green)', flexShrink: 0 }} />
                <span>Better Route Available!</span>
              </div>
              <div className="alt-banner-route">{alternateRoute.summary}</div>
              <div className="alt-banner-meta">
                <span className="alt-time-saved">⏱ Saves {alternateRoute.timeSaved} mins</span>
                <span className="alt-condition">{alternateRoute.condition}</span>
              </div>
              <button
                className="alt-banner-use-btn"
                onClick={() => {
                  setDestText(alternateRoute.summary);
                  setAlternateRoute(null);
                  showToast(`✅ Route updated to ${alternateRoute.summary}`, 'info');
                }}
              >
                Use This Route
              </button>
            </motion.div>
          )}

          {routeInfo && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="route-results-panel"
            >
              <div className="results-header">{routeInfo.modeText} Details</div>
              
              <div className="active-route-meta-panel">
                <div className="meta-row">
                  <span className="meta-label">Distance:</span>
                  <span className="meta-value">{routeInfo.distance}</span>
                </div>
                <div className="meta-row">
                  <span className="meta-label">Expected Duration:</span>
                  <span className="meta-value text-accent">{routeInfo.trafficTime}</span>
                </div>
                {routeMode === 'eco' && (
                  <>
                    <div className="meta-row">
                      <span className="meta-label">Fuel Saved:</span>
                      <span className="meta-value green">{routeInfo.fuelSaved}</span>
                    </div>
                    <div className="meta-row">
                      <span className="meta-label">CO2 Avoided:</span>
                      <span className="meta-value green">{routeInfo.co2Saved}</span>
                    </div>
                  </>
                )}
                {routeMode === 'safety' && (
                  <>
                    <div className="meta-row">
                      <span className="meta-label">Safety Rating:</span>
                      <span className="meta-value green">{routeInfo.safetyScore}/100</span>
                    </div>
                    <div className="meta-row">
                      <span className="meta-label">Lighting Status:</span>
                      <span className="meta-value green" style={{ fontSize: '0.55rem' }}>{routeInfo.lighting}</span>
                    </div>
                  </>
                )}
                {routeMode === 'night' && (
                  <div className="meta-row">
                    <span className="meta-label">Lighting Security:</span>
                    <span className="meta-value orange" style={{ fontSize: '0.55rem' }}>{routeInfo.lighting}</span>
                  </div>
                )}
                <div className="meta-row">
                  <span className="meta-label">Bypass Recommendation:</span>
                  <span className="meta-value text-accent" style={{ fontSize: '0.6rem' }}>{activeRouteText}</span>
                </div>
              </div>

              {routeInfo.delayMins > 0 && (
                <div className="delay-badge danger" style={{ marginTop: '8px' }}>
                  <AlertCircle size={12} />
                  <span>Grid Delay: <strong>+{routeInfo.delayMins} mins</strong> expected.</span>
                </div>
              )}
            </motion.div>
          )}

          {/* Map Controls */}
          <div className="hud-layer-controls">
            <div className="toggle-group">
              <span>Show Live Traffic Layer</span>
              <button 
                type="button" 
                onClick={() => setUseTraffic(!useTraffic)}
                className={`hud-toggle ${useTraffic ? 'active' : ''}`}
              >
                <span className="toggle-slider" />
              </button>
            </div>

            <div className="radius-selector">
              <span className="radius-label">Scanning Incident Area</span>
              <div className="radius-buttons">
                {[1000, 5000, 10000].map((rad) => (
                  <button 
                    key={rad}
                    onClick={() => setSelectedRadius(rad)}
                    className={`btn-radius ${selectedRadius === rad ? 'active' : ''}`}
                  >
                    {rad / 1000}km
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Viewport Box (Interactive SVG fallback map or real Google Maps instance) */}
        <div className="map-viewport-wrapper">
          
          {/* Emergency Ambulance Trigger Overlay */}
          <button 
            type="button"
            className={`emergency-override-map-trigger ${emergencyActive ? 'active' : ''}`}
            onClick={handleEmergencyClick}
          >
            🚨 {emergencyActive ? "Emergency Corridor Active" : "Trigger Emergency Corridor"}
          </button>

          {isDemoMode ? (
            <div className="demo-map-canvas-wrapper">
              <svg className="demo-map-svg" viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255, 159, 28, 0.02)" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
                <rect width="100%" height="100%" fill="transparent" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="2" />

                {/* Rivers */}
                <path d="M 0 400 Q 350 350 420 280 T 800 200" fill="none" stroke="#0d1f2d" strokeWidth="40" opacity="0.65" />
                <path d="M 0 400 Q 350 350 420 280 T 800 200" fill="none" stroke="#102d42" strokeWidth="6" opacity="0.8" />

                {/* Major Roads */}
                <g className="demo-roads" opacity="0.75">
                  <rect id="ring-road-path" x="100" y="80" width="600" height="340" rx="30" fill="none" stroke="#1d1d1d" strokeWidth="12" />
                  <rect x="100" y="80" width="600" height="340" rx="30" fill="none" stroke="#2a2a2a" strokeWidth="2" strokeDasharray="6 8" />
                  
                  <line x1="400" y1="0" x2="400" y2="500" stroke="#1d1d1d" strokeWidth="12" />
                  <line x1="400" y1="0" x2="400" y2="500" stroke="#2c2c2c" strokeWidth="1" strokeDasharray="4 6" />

                  <line x1="0" y1="250" x2="800" y2="250" stroke="#1d1d1d" strokeWidth="12" />
                  <line x1="0" y1="250" x2="800" y2="250" stroke="#2c2c2c" strokeWidth="1" strokeDasharray="4 6" />
                </g>

                {/* City Congestion Heatmaps */}
                {useTraffic && (
                  <g className="city-congestion-heatspots" opacity="0.5">
                    {/* Hotspot 1 (Red heavy congestion near junction) */}
                    <circle cx="280" cy="150" r="40" fill="url(#redGlow)" className="heatmap-glow" />
                    <circle cx="680" cy="280" r="50" fill="url(#redGlow)" className="heatmap-glow" />
                    {/* Hotspot 2 (Orange moderate congestion) */}
                    <circle cx="420" cy="320" r="35" fill="url(#orangeGlow)" className="heatmap-glow" />
                    
                    {/* Radial Gradients */}
                    <defs>
                      <radialGradient id="redGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="var(--density-high)" stopOpacity="0.7" />
                        <stop offset="100%" stopColor="var(--density-high)" stopOpacity="0" />
                      </radialGradient>
                      <radialGradient id="orangeGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="var(--density-mid)" stopOpacity="0.7" />
                        <stop offset="100%" stopColor="var(--density-mid)" stopOpacity="0" />
                      </radialGradient>
                    </defs>
                  </g>
                )}

                {/* Traffic Flow Overlays */}
                {useTraffic && (
                  <g className="demo-traffic-layers">
                    <path d="M 400 80 H 670 Q 700 80 700 110 V 250" fill="none" stroke="var(--density-high)" strokeWidth="3.5" opacity="0.8" />
                    <path d="M 700 250 V 390 Q 700 420 670 420 H 400" fill="none" stroke="var(--density-mid)" strokeWidth="3.5" opacity="0.8" />
                    <path d="M 400 420 H 130 Q 100 420 100 390 V 250" fill="none" stroke="var(--density-low)" strokeWidth="3.5" opacity="0.8" />
                    <path d="M 100 250 V 110 Q 100 80 130 80 H 400" fill="none" stroke="var(--density-low)" strokeWidth="3.5" opacity="0.8" />
                  </g>
                )}

                {/* Scanning Radius Circle */}
                <circle 
                  cx="480" 
                  cy="360" 
                  r={selectedRadius / 15} 
                  fill="rgba(255, 159, 28, 0.05)" 
                  stroke="var(--accent-primary)" 
                  strokeWidth="1.5" 
                  strokeDasharray="4 4"
                  className="demo-radius-pulse"
                />

                {/* Geolocation Landmark Markers */}
                {MOCK_LANDMARKS.map((land, idx) => (
                  <g key={`land-${idx}`} className="demo-landmark-group">
                    <circle cx={land.x} cy={land.y} r="5.5" fill="#111" stroke="var(--accent-secondary)" strokeWidth="2" />
                    <circle cx={land.x} cy={land.y} r="2" fill="var(--accent-secondary)" />
                    <text x={land.x} y={land.y - 12} textAnchor="middle" fill="var(--text-secondary)" fontSize="9.5" fontWeight="700" className="map-label">
                      {land.name}
                    </text>
                  </g>
                ))}

                {/* Congestion Hotspots (Accidents & Alerts) */}
                {incidents.map((hot) => {
                  const dist = Math.sqrt(Math.pow(hot.x - 480, 2) + Math.pow(hot.y - 360, 2));
                  const isVisible = dist <= (selectedRadius / 15);

                  if (!isVisible) return null;

                  return (
                    <g key={`hot-${hot.id}`} className="demo-hotspot-pin cursor-pointer">
                      <circle cx={hot.x} cy={hot.y} r="8.5" fill={hot.severity === 'danger' ? 'var(--density-high)' : 'var(--density-mid)'} opacity="0.9" />
                      <circle cx={hot.x} cy={hot.y} r="14" fill="none" stroke={hot.severity === 'danger' ? 'var(--density-high)' : 'var(--density-mid)'} strokeWidth="1" className="ping-effect" />
                      <circle cx={hot.x} cy={hot.y} r="3" fill="#FFF" />
                      <title>{hot.title}: {hot.desc}</title>
                    </g>
                  );
                })}

                {/* Calculated Routing Pathway */}
                {routeInfo && routeInfo.startNode && routeInfo.endNode && !emergencyActive && (
                  <g className="demo-route-path animate-glowing">
                    <path 
                      d={`M ${routeInfo.startNode.x} ${routeInfo.startNode.y} L ${routeInfo.startNode.x} 250 L 400 250 L 400 ${routeInfo.endNode.y} L ${routeInfo.endNode.x} ${routeInfo.endNode.y}`}
                      fill="none"
                      stroke="var(--accent-primary)"
                      strokeWidth="6.5"
                      opacity="0.3"
                      strokeLinecap="round"
                    />
                    <path 
                      d={`M ${routeInfo.startNode.x} ${routeInfo.startNode.y} L ${routeInfo.startNode.x} 250 L 400 250 L 400 ${routeInfo.endNode.y} L ${routeInfo.endNode.x} ${routeInfo.endNode.y}`}
                      fill="none"
                      stroke="var(--accent-primary)"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeDasharray="8 12"
                      className="demo-route-stroke"
                    />
                  </g>
                )}

                {/* Emergency Corridor Highlight Path */}
                {emergencyActive && (
                  <g className="demo-emergency-corridor-glowing">
                    <path 
                      d="M 100 250 L 400 250 L 400 390 L 700 390"
                      fill="none"
                      stroke="#00d2ff"
                      strokeWidth="8"
                      opacity="0.35"
                      strokeLinecap="round"
                    />
                    <path 
                      d="M 100 250 L 400 250 L 400 390 L 700 390"
                      fill="none"
                      className="emergency-glowing-path"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </g>
                )}

                {/* Digital Twin simulated moving vehicles */}
                {digitalTwinActive && (
                  <g className="digital-twin-cars">
                    {/* Car N to S */}
                    <circle r="4" fill="#00ff00" className="twin-vehicle-dot" style={{ motionPath: "path('M 400 0 L 400 500')", motionKeyframes: "0% { offset-distance: 0%; } 100% { offset-distance: 100%; }" }} />
                    <circle r="4" fill="#ff0000" className="twin-vehicle-dot" style={{ motionPath: "path('M 100 80 H 700 V 420 H 100 Z')", motionKeyframes: "0% { offset-distance: 10%; } 100% { offset-distance: 110%; }" }} />
                    <circle r="4" fill="#ff9f1c" className="twin-vehicle-dot" style={{ motionPath: "path('M 800 250 L 0 250')", motionKeyframes: "0% { offset-distance: 30%; } 100% { offset-distance: 130%; }" }} />
                  </g>
                )}
              </svg>

              <div className="demo-map-indicator">
                <Info size={12} className="text-yellow" />
                <span>Smart Fallback Map Grid</span>
              </div>
            </div>
          ) : (
            <div className="google-map-wrapper-inner" style={{ width: '100%', height: '100%' }}>
              <div ref={mapRef} className="google-map-viewport" />
              <button 
                onClick={() => detectUserLocation(true)} 
                className="btn-map-overlay-locate"
                title="Recenter"
              >
                <Compass size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Smart Features Panels / Widgets Sidebar */}
        <div className="maps-widgets-panel">
          <div className="widgets-metrics-grid">
            <div className="widget-card card">
              <span className="widget-label">Platform Score</span>
              <div className="widget-value text-mono text-green">
                {liveTrafficScore}/100
              </div>
              <span className="widget-subtitle">
                {liveTrafficScore >= 85 ? "Excellent Flow" : liveTrafficScore >= 70 ? "Good Rating" : "Moderate Slowdowns"}
              </span>
            </div>

            <div className="widget-card card">
              <span className="widget-label">Congestion Index</span>
              <div className="widget-value text-mono text-yellow">{congestionIndex}%</div>
              <span className="widget-subtitle">Grid road density</span>
            </div>

            <div className="widget-card card">
              <span className="widget-label">Estimated Delay</span>
              <div className="widget-value text-mono text-red">+{estimatedDelay}m</div>
              <span className="widget-subtitle">Monitored sectors</span>
            </div>
          </div>

          {/* Multi-Tab Selector Head */}
          <div className="widgets-tabs">
            {[
              { id: 'predictions', label: '📊 Forecasts' },
              { id: 'commute', label: '🕐 Commute' },
              { id: 'parking', label: '🅿 Parking' },
              { id: 'incidents', label: '⚠ Incidents' },
              { id: 'weather', label: '🌧 Weather' },
              { id: 'pollution', label: '🌿 Eco' },
              { id: 'smartcity', label: '🏙 City' },
              { id: 'gamification', label: '🏅 Rewards' },
              { id: 'chat', label: '🤖 AI Chat' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`btn-tab ${activeTab === tab.id ? 'active' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Dynamic Tab Panes */}
          <div className="tab-content-area card">
            <AnimatePresence mode="wait">
              
              {/* Tab 1: AI Forecasts */}
              {activeTab === 'predictions' && (
                <motion.div
                  key="predictions"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="tab-pane"
                >
                  <div className="parking-sort-header">
                    <span>Forecast Window:</span>
                    <div className="parking-sort-buttons">
                      {['15m', '30m', '1h', '3h', '6h'].map(per => (
                        <button
                          key={per}
                          onClick={() => setForecastPeriod(per)}
                          className={`btn-sort-parking ${forecastPeriod === per ? 'active' : ''}`}
                        >
                          {per}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* TrafficScore™ readout */}
                  <div className="trafficscore-display">
                    <div className="ts-score-left">
                      <div className="ts-score-label">TrafficScore™</div>
                      <div className="ts-score-value text-mono" style={{ color: liveTrafficScore >= 80 ? 'var(--signal-green)' : liveTrafficScore >= 60 ? 'var(--accent-primary)' : 'var(--signal-red)' }}>
                        {liveTrafficScore}/100
                      </div>
                    </div>
                    <div className="ts-score-right">
                      <div className="ts-score-tag" style={{ color: liveTrafficScore >= 80 ? 'var(--signal-green)' : 'var(--accent-primary)' }}>
                        {liveTrafficScore >= 85 ? 'Excellent Flow' : liveTrafficScore >= 70 ? 'Good Rating' : liveTrafficScore >= 50 ? 'Moderate Slowdowns' : 'Heavy Congestion'}
                      </div>
                      <div className="ts-score-meta">Congestion: {congestionIndex < 30 ? 'Low' : congestionIndex < 60 ? 'Moderate' : 'High'}</div>
                      <div className="ts-score-meta">Road Availability: {100 - congestionIndex}%</div>
                    </div>
                  </div>

                  <div className="live-forecasts-wrapper">
                    {[
                      { period: '15m', congestion: '88% Heavy', delay: '+14 mins', risk: 'High Risk — collision warning', confidence: '92%', trend: '↑ Worsening' },
                      { period: '30m', congestion: '65% Moderate', delay: '+8 mins', risk: 'Moderate conditions', confidence: '87%', trend: '→ Stable' },
                      { period: '1h', congestion: '42% Moderate', delay: '+5 mins', risk: 'Road construction active', confidence: '80%', trend: '↓ Improving' },
                      { period: '3h', congestion: '22% Light', delay: '+2 mins', risk: 'Normal roadway conditions', confidence: '74%', trend: '↓ Clear' },
                      { period: '6h', congestion: '18% Smooth', delay: '+0 mins', risk: 'Clear — evening off-peak', confidence: '68%', trend: '↓ Off-peak' },
                    ].filter(f => f.period === forecastPeriod).map(f => (
                      <>
                        <div className="forecast-row-card">
                          <span className="forecast-time-label">Expected Congestion:</span>
                          <span className={`forecast-metric-badge ${parseInt(f.congestion) > 60 ? 'red' : parseInt(f.congestion) > 35 ? 'yellow' : 'green'}`}>
                            {f.congestion}
                          </span>
                        </div>
                        <div className="forecast-row-card">
                          <span className="forecast-time-label">Travel Time Increase:</span>
                          <span className="text-mono" style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--text-primary)' }}>{f.delay}</span>
                        </div>
                        <div className="forecast-row-card">
                          <span className="forecast-time-label">Road Risk:</span>
                          <span className="text-mono text-accent" style={{ fontSize: '0.65rem', fontWeight: '800' }}>{f.risk}</span>
                        </div>
                        <div className="forecast-row-card">
                          <span className="forecast-time-label">AI Confidence:</span>
                          <span style={{ fontSize: '0.68rem', fontWeight: '700', color: 'var(--signal-green)' }}>{f.confidence}</span>
                        </div>
                        <div className="forecast-row-card">
                          <span className="forecast-time-label">Traffic Trend:</span>
                          <span style={{ fontSize: '0.68rem', fontWeight: '700', color: 'var(--text-secondary)' }}>{f.trend}</span>
                        </div>
                      </>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Tab 2: AI Commute Planner */}
              {activeTab === 'commute' && (
                <motion.div
                  key="commute"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="tab-pane"
                >
                  <form className="commute-form" onSubmit={handleCommuteSubmit}>
                    <div className="commute-inputs-row">
                      <div className="input-group">
                        <label style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Target Arrival</label>
                        <input 
                          type="time" 
                          value={commuteOfficeTime}
                          onChange={(e) => setCommuteOfficeTime(e.target.value)}
                          className="hud-input" 
                          style={{ padding: '6px' }}
                        />
                      </div>
                      <div className="input-group">
                        <label style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Meeting/Call Time</label>
                        <input 
                          type="time" 
                          value={commuteMeetingTime}
                          onChange={(e) => setCommuteMeetingTime(e.target.value)}
                          className="hud-input"
                          style={{ padding: '6px' }}
                        />
                      </div>
                    </div>
                    
                    <button type="submit" className="btn btn-primary" style={{ padding: '6px' }}>
                      Calculate Departure Time
                    </button>
                  </form>

                  {commuteResult && (
                    <div className="commute-plan-result">
                      <div className="commute-plan-title">
                        <Clock size={12} className="text-green" />
                        <span>Recommended Schedule:</span>
                      </div>
                      <div className="commute-plan-metric">
                        {commuteResult.best_departure}
                      </div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
                        Expected Traffic: <strong className="text-accent">{commuteResult.expected_traffic}</strong>
                      </div>
                      <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>
                        Route: <strong>{commuteResult.recommended_route}</strong>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Tab 3: Parking Finder */}
              {activeTab === 'parking' && (
                <motion.div
                  key="parking"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="tab-pane"
                >
                  <div className="parking-sort-header">
                    <span>Sort by:</span>
                    <div className="parking-sort-buttons">
                      {[
                        { id: 'nearest', label: 'Proximity' },
                        { id: 'cheapest', label: 'Price' },
                        { id: 'available', label: 'Occupancy' }
                      ].map(sort => (
                        <button
                          key={sort.id}
                          onClick={() => setParkingSort(sort.id)}
                          className={`btn-sort-parking ${parkingSort === sort.id ? 'active' : ''}`}
                        >
                          {sort.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="parking-list-container">
                    {sortedParking.map((spot, idx) => (
                      <div key={idx} className="parking-card-item">
                        <div className="parking-info-left">
                          <span className="parking-spot-name">{spot.name}</span>
                          <span className="parking-spot-meta">
                            {spot.distance_meters}m away · {spot.walking_time_minutes}m walk
                          </span>
                        </div>
                        <div className="parking-info-right">
                          <span className={`parking-availability-value ${spot.available_spaces > 30 ? 'high' : spot.available_spaces > 10 ? 'mid' : 'low'}`}>
                            {spot.available_spaces} spaces left
                          </span>
                          <span className="parking-cost">₹{spot.cost_per_hour}/hr</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Tab 4: Incidents List */}
              {activeTab === 'incidents' && (
                <motion.div
                  key="incidents"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="tab-pane incidents-list"
                >
                  {incidents.map((inc) => (
                    <div key={inc.id} className={`incident-card-item ${inc.severity === 'danger' ? 'danger' : 'warning'}`}>
                      <div className="incident-card-header">
                        <span className="incident-card-title">{inc.title}</span>
                        <span className={`incident-severity-badge ${inc.severity}`}>
                          {inc.severity}
                        </span>
                      </div>
                      <p className="incident-card-desc">{inc.desc}</p>
                      <div className="incident-card-footer">
                        <span>Delay: +{inc.delay || inc.delay_minutes || 8} mins</span>
                        <span>Bypass: {inc.suggested_route}</span>
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}

              {/* Tab 5: Weather System */}
              {activeTab === 'weather' && (
                <motion.div
                  key="weather"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="tab-pane weather-details-card"
                >
                  <div className="weather-current-row">
                    <div className="weather-temp-block">
                      <CloudRain className="text-accent" size={32} />
                      <div>
                        <div className="weather-temp-value">{weatherInfo.temp_c}°C</div>
                        <div className="weather-condition-text">{weatherInfo.condition}</div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
                      <div>Visibility: {weatherInfo.visibility_m}m</div>
                      <div>Flood Risk: <strong className="text-red">{weatherInfo.flood_risk}</strong></div>
                    </div>
                  </div>

                  {weatherInfo.alerts && weatherInfo.alerts.length > 0 && (
                    <div className="weather-alert-box">
                      <ShieldAlert size={16} />
                      <span>{weatherInfo.alerts[0]}</span>
                    </div>
                  )}

                  <div className="prediction-divider" />
                  
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                    <strong>Traffic Delay Impact:</strong>
                    <p style={{ margin: '4px 0 0 0' }}>{weatherInfo.traffic_impact}</p>
                  </div>
                </motion.div>
              )}

              {/* Tab 6: Pollution & Personal Impact */}
              {activeTab === 'pollution' && (
                <motion.div
                  key="pollution"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="tab-pane personal-impact-container"
                >
                  <div className="pollution-tabs">
                    {['daily', 'weekly', 'monthly'].map(p => (
                      <button
                        key={p}
                        onClick={() => setPollutionPeriod(p)}
                        className={`btn-pollution-period ${pollutionPeriod === p ? 'active' : ''}`}
                      >
                        {p.toUpperCase()}
                      </button>
                    ))}
                  </div>

                  {/* Pollution telemetry data */}
                  <div className="pollution-stats-grid">
                    <div className="pollution-stat-card">
                      <div className="widget-label">CO2 Released</div>
                      <div className="pollution-val-highlight">
                        {pollutionData[pollutionPeriod]?.co2_kg?.toFixed(1) || '0.0'} kg
                      </div>
                    </div>
                    <div className="pollution-stat-card">
                      <div className="widget-label">Emissions Saved</div>
                      <div className="pollution-val-highlight green">
                        {pollutionData[pollutionPeriod]?.reduction_kg?.toFixed(1) || '0.0'} kg
                      </div>
                    </div>
                  </div>

                  <div className="prediction-divider" />

                  {/* Personal counters */}
                  <div style={{ fontSize: '0.7rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-primary)' }}>
                    Your Personal Impact
                  </div>

                  <div className="impact-counters-grid">
                    <div className="impact-counter-card">
                      <div className="widget-label" style={{ fontSize: '0.52rem' }}>Minutes Saved</div>
                      <div className="impact-counter-val">{personalImpact.minutes_saved}m</div>
                    </div>
                    <div className="impact-counter-card">
                      <div className="widget-label" style={{ fontSize: '0.52rem' }}>CO2 Reduced</div>
                      <div className="impact-counter-val">{personalImpact.co2_reduced_kg}kg</div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Tab 7: Smart City Command Center */}
              {activeTab === 'smartcity' && (
                <motion.div
                  key="smartcity"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="tab-pane"
                  style={{ gap: '10px', textAlign: 'left' }}
                >
                  {/* Municipality KPIs */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '8px' }}>
                    {[
                      { label: 'Throughput', value: '142,500', unit: 'vehicles', color: 'var(--accent-primary)' },
                      { label: 'Signal Efficiency', value: '91.4%', unit: 'avg', color: 'var(--signal-green)' },
                      { label: 'Avg Wait Time', value: '34s', unit: 'vs 87s fixed', color: 'var(--accent-secondary)' },
                      { label: 'Active Corridors', value: '248', unit: 'junctions', color: '#60a5fa' },
                    ].map((kpi, i) => (
                      <div key={i} className="city-kpi-card" style={{ '--kpi-color': kpi.color }}>
                        <div className="city-kpi-value" style={{ color: kpi.color }}>{kpi.value}</div>
                        <div className="city-kpi-label">{kpi.label}</div>
                        <div className="city-kpi-unit">{kpi.unit}</div>
                      </div>
                    ))}
                  </div>

                  <div className="prediction-divider" />

                  {/* Top Critical Junctions */}
                  <div style={{ fontSize: '0.62rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                    🔴 Top Critical Junctions
                  </div>
                  {[
                    { name: 'SP Ring Road Jct 2', wait: '145s', density: '92%' },
                    { name: 'Sardar Patel Bridge', wait: '128s', density: '87%' },
                    { name: 'Ashram Road × CG', wait: '118s', density: '81%' },
                  ].map((j, i) => (
                    <div key={i} className="junction-row danger">
                      <span className="junction-rank">#{i+1}</span>
                      <span className="junction-name">{j.name}</span>
                      <span className="junction-wait text-red">{j.wait}</span>
                    </div>
                  ))}

                  <div className="prediction-divider" />

                  {/* Top Improved Junctions */}
                  <div style={{ fontSize: '0.62rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                    🟢 Most Improved
                  </div>
                  {[
                    { name: 'Science City Elevated', wait: '14s', improvement: '-73%' },
                    { name: 'Metro Trade Plaza', wait: '18s', improvement: '-68%' },
                    { name: 'Airport Junction 4', wait: '22s', improvement: '-61%' },
                  ].map((j, i) => (
                    <div key={i} className="junction-row success">
                      <span className="junction-rank">#{i+1}</span>
                      <span className="junction-name">{j.name}</span>
                      <span className="junction-wait text-green">{j.wait} ({j.improvement})</span>
                    </div>
                  ))}

                  <div className="prediction-divider" />

                  {/* Digital Twin simulation toggle switch */}
                  <div className="toggle-group" style={{ margin: '4px 0' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-primary)' }}>Digital Twin Mode</span>
                      <span style={{ fontSize: '0.58rem', color: 'var(--text-muted)' }}>Visualize simulated vehicle positions</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setDigitalTwinActive(!digitalTwinActive);
                        showToast(digitalTwinActive ? "Digital twin simulation deactivated." : "🏙 Interactive City Digital Twin Active — vehicles now simulating.", "info");
                      }}
                      className={`hud-toggle ${digitalTwinActive ? 'active' : ''}`}
                    >
                      <span className="toggle-slider" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Tab 8: Gamification — Rewards & Achievements */}
              {activeTab === 'gamification' && (
                <motion.div
                  key="gamification"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="tab-pane"
                >
                  <GamificationPanel />
                </motion.div>
              )}

              {/* Tab 9: AI Chat Assistant */}
              {activeTab === 'chat' && (
                <motion.div
                  key="chat"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="tab-pane"
                >
                  <div className="chat-widget-wrapper">
                    <div className="chat-header-bar">
                      <Zap size={12} style={{ color: 'var(--accent-primary)' }} />
                      <span style={{ fontSize: '0.65rem', fontWeight: '700', color: 'var(--text-secondary)' }}>Powered by Gemini AI</span>
                    </div>
                    <div className="chat-messages-area">
                      {chatHistory.map((msg, idx) => (
                        <div key={idx} className={`chat-bubble ${msg.sender}`}>
                          {msg.text}
                        </div>
                      ))}
                      {isTyping && (
                        <div className="chat-bubble ai typing-indicator">
                          <span /><span /><span />
                        </div>
                      )}
                    </div>
                    <div className="chat-quick-prompts">
                      {['Why is traffic high?', 'Fastest route now', 'When to leave?'].map((q, i) => (
                        <button
                          key={i}
                          className="chat-quick-btn"
                          onClick={() => { setChatInput(q); }}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                    <form className="chat-input-row" onSubmit={handleSendChat}>
                      <input
                        type="text"
                        placeholder="Ask anything about traffic..."
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        className="chat-text-input"
                      />
                      <button type="submit" className="btn-send-chat">
                        <Send size={12} />
                      </button>
                    </form>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

// Custom Premium Google Maps Dark Styling JSON
const darkMapStyle = [
  { "elementType": "geometry", "stylers": [{ "color": "#212121" }] },
  { "elementType": "labels.icon", "stylers": [{ "visibility": "off" }] },
  { "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
  { "elementType": "labels.text.stroke", "stylers": [{ "color": "#212121" }] },
  { "featureType": "administrative", "elementType": "geometry", "stylers": [{ "color": "#757575" }] },
  { "featureType": "administrative.country", "elementType": "labels.text.fill", "stylers": [{ "color": "#9e9e9e" }] },
  { "featureType": "administrative.land_parcel", "stylers": [{ "visibility": "off" }] },
  { "featureType": "administrative.locality", "elementType": "labels.text.fill", "stylers": [{ "color": "#bdbdbd" }] },
  { "featureType": "poi", "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
  { "featureType": "poi.park", "elementType": "geometry", "stylers": [{ "color": "#181818" }] },
  { "featureType": "poi.park", "elementType": "labels.text.fill", "stylers": [{ "color": "#616161" }] },
  { "featureType": "poi.park", "elementType": "labels.text.stroke", "stylers": [{ "color": "#1b1b1b" }] },
  { "featureType": "road", "elementType": "geometry.fill", "stylers": [{ "color": "#2c2c2c" }] },
  { "featureType": "road", "elementType": "labels.text.fill", "stylers": [{ "color": "#8a8a8a" }] },
  { "featureType": "road.arterial", "elementType": "geometry", "stylers": [{ "color": "#373737" }] },
  { "featureType": "road.highway", "elementType": "geometry", "stylers": [{ "color": "#3c3c3c" }] },
  { "featureType": "road.highway.controlled_access", "elementType": "geometry", "stylers": [{ "color": "#4e4e4e" }] },
  { "featureType": "road.local", "elementType": "labels.text.fill", "stylers": [{ "color": "#616161" }] },
  { "featureType": "transit", "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
  { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#000000" }] },
  { "featureType": "water", "elementType": "labels.text.fill", "stylers": [{ "color": "#3d3d3d" }] }
];
