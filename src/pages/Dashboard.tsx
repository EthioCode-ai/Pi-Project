import React, { useRef, useEffect, useState } from 'react';
import {
  Users,
  Car,
  DollarSign,
  TrendingUp,
  MapPin,
  Clock,
  Star,
  Navigation,
  Eye,
  EyeOff
} from 'lucide-react';
import QRCodeGenerator from '../components/QRCodeGenerator';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { marketService, Market } from '../utils/marketService';
import GoogleMapsError from '../components/GoogleMapsError';

declare global {
  interface Window {
    google: any;
    initDashboardMap: () => void;
  }
}

const Dashboard: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [mapsLoaded, setMapsLoaded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [showDrivers, setShowDrivers] = useState(true);
  const [showRiders, setShowRiders] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [activeRides, setActiveRides] = useState<any[]>([]);
  const [driverMarkers, setDriverMarkers] = useState<any[]>([]);
  const [riderMarkers, setRiderMarkers] = useState<any[]>([]);
  const [availableMarkets, setAvailableMarkets] = useState<Market[]>([]);
  const [selectedMarket, setSelectedMarket] = useState<Market | null>(null);
  const [marketRadius, setMarketRadius] = useState(15);
  const [radiusCircle, setRadiusCircle] = useState<any>(null);
  const [adminLocation, setAdminLocation] = useState<{lat: number, lng: number} | null>(null);
  const [adminMarker, setAdminMarker] = useState<any>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [realDrivers, setRealDrivers] = useState<any[]>([]);
  const [realRiders, setRealRiders] = useState<any[]>([]);

  useEffect(() => {
    // Load markets from shared service
    const markets = marketService.getAllMarkets();
    setAvailableMarkets(markets);
    
    // Set default market to Bentonville instead of first market (which might be NYC)
    const bentonvilleMarket = markets.find(m => m.name === 'Bentonville, AR');
    if (bentonvilleMarket) {
      setSelectedMarket(bentonvilleMarket);
    } else if (markets.length > 0) {
      setSelectedMarket(markets[0]);
    }
  }, []);

  // Show real user when signed in as driver, otherwise empty
  const fetchRealDriversAndRiders = () => {
    try {
      console.log('📊 Fetching real drivers and riders...');
      const token = localStorage.getItem('authToken');
      
      // If user is logged in as a driver, show them on the map
      if (token && (token.includes('driver') || token === 'demo-driver-token')) {
        const currentDriver = {
          id: 'current-user',
          name: 'You (Current Driver)',
          email: 'current@driver.com',
          user_type: 'driver',
          rating: 5.0,
          status: 'active',
          lat: 36.3729 + (Math.random() - 0.5) * 0.01,
          lng: -94.2088 + (Math.random() - 0.5) * 0.01,
          last_update: 'Now'
        };
        setRealDrivers([currentDriver]);
        console.log('✅ Set current driver on map');
      } else {
        // No mock drivers - show empty
        setRealDrivers([]);
        console.log('✅ No driver data - showing empty');
      }
      
      // No mock riders either
      setRealRiders([]);
    } catch (error) {
      console.log('Unable to show real driver data:', error);
      setRealDrivers([]);
      setRealRiders([]);
    }
  };

  // Fetch real data when component mounts or market changes
  useEffect(() => {
    fetchRealDriversAndRiders();
  }, [selectedMarket]);

  // Use real drivers instead of mock data

  // Real statistics from database
  const [stats, setStats] = useState([
    {
      title: 'Active Rides',
      value: '0',
      change: 'Loading...',
      positive: true,
      icon: Car,
      color: '#3b82f6'
    },
    {
      title: 'Online Drivers',
      value: String(realDrivers.filter(d => d.status !== 'offline').length),
      change: realDrivers.length === 0 ? 'No drivers online' : 'Real count',
      positive: realDrivers.length > 0,
      icon: Users,
      color: '#10b981'
    },
    {
      title: "Today's Revenue",
      value: '$0.00',
      change: 'Loading...',
      positive: true,
      icon: DollarSign,
      color: '#f59e0b'
    },
    {
      title: 'Total Riders',
      value: '0',
      change: 'Loading...',
      positive: true,
      icon: Clock,
      color: '#8b5cf6'
    }
  ]);

  // Fetch real statistics from database
  const fetchRealStats = async () => {
    try {
      const token = localStorage.getItem('authToken') || 'demo-admin-token';
      
      // Fetch active rides
      const ridesResponse = await fetch('/api/rides/active', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (ridesResponse.ok) {
        const data = await ridesResponse.json();
        const activeRides = data.success ? data.rides.length : 0;
        
        // Calculate revenue from rides
        const todayRevenue = data.success ? data.rides.reduce((sum: number, ride: any) => {
          return sum + (ride.final_fare || ride.estimated_fare?.total || 0);
        }, 0) : 0;

        setStats([
          {
            title: 'Active Rides',
            value: String(activeRides),
            change: activeRides > 0 ? 'Real-time data' : 'No active rides',
            positive: activeRides > 0,
            icon: Car,
            color: '#3b82f6'
          },
          {
            title: 'Online Drivers',
            value: String(realDrivers.filter(d => d.status !== 'offline').length),
            change: realDrivers.length > 0 ? 'Real drivers online' : 'No drivers online',
            positive: realDrivers.length > 0,
            icon: Users,
            color: '#10b981'
          },
          {
            title: "Today's Revenue",
            value: `$${todayRevenue.toFixed(2)}`,
            change: 'Real transactions',
            positive: todayRevenue > 0,
            icon: DollarSign,
            color: '#f59e0b'
          },
          {
            title: 'Ride Requests',
            value: String(activeRides),
            change: 'Real requests',
            positive: activeRides > 0,
            icon: Clock,
            color: '#8b5cf6'
          }
        ]);
      }
    } catch (error) {
      console.error('Failed to fetch real stats:', error);
    }
  };

  // Fetch stats when component mounts
  useEffect(() => {
    fetchRealStats();
  }, [realDrivers]);

  const chartData = [
    { time: '00:00', rides: 12 },
    { time: '04:00', rides: 8 },
    { time: '08:00', rides: 45 },
    { time: '12:00', rides: 78 },
    { time: '16:00', rides: 92 },
    { time: '20:00', rides: 67 },
    { time: '23:59', rides: 34 }
  ];

  const activities = [
    { id: 1, user: 'Driver D042', action: 'completed ride #1234', time: '2 min ago', avatar: 'D' },
    { id: 2, user: 'Rider R089', action: 'requested ride to Airport', time: '5 min ago', avatar: 'R' },
    { id: 3, user: 'Driver D021', action: 'went online', time: '8 min ago', avatar: 'D' },
    { id: 4, user: 'System', action: 'surge pricing activated in Downtown', time: '12 min ago', avatar: 'S' },
  ];

  // Initialize Google Maps
  useEffect(() => {
    console.log('🗺️ Dashboard Google Maps initializing (auto-refresh paused)');
    initializeGoogleMaps();

    // Cleanup function to prevent memory leaks
    return () => {
      if (adminMarker) {
        adminMarker.setMap(null);
      }
      if (radiusCircle) {
        radiusCircle.setMap(null);
      }
      driverMarkers.forEach(marker => marker.setMap(null));
      riderMarkers.forEach(marker => marker.setMap(null));
    };
  }, []);

  // Load Google Maps API key and script
  useEffect(() => {
    const loadGoogleMaps = async () => {
      try {
        // Get API key from server
        const response = await fetch('/api/config/maps-key');
        const data = await response.json();

        if (!data.key) {
          setMapError('Google Maps API key not configured. Please add GMaps_Key to your environment variables.');
          return;
        }

        // Load Google Maps if not already loaded
        if (!window.google) {
          const script = document.createElement('script');
          script.src = `https://maps.googleapis.com/maps/api/js?key=${data.key}&libraries=places,geometry`;
          script.async = true;
          script.defer = true;
          script.onload = () => {
            setMapsLoaded(true);
          };
          script.onerror = () => {
            console.error('Failed to load Google Maps');
            setMapError('Failed to load Google Maps. Please check your API key configuration.');
          };
          document.head.appendChild(script);
        } else {
          setMapsLoaded(true);
        }
      } catch (error) {
        console.error('Error loading Google Maps config:', error);
        setMapError('Failed to load Google Maps configuration.');
      }
    };

    loadGoogleMaps();
  }, []);


  // Track admin location
  useEffect(() => {
    if (map && isMapLoaded) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setAdminLocation(location);

          // Add admin location marker
          if (adminMarker) {
            adminMarker.setMap(null);
          }

          // Add admin location marker using AdvancedMarkerElement
          if (window.google.maps.marker && window.google.maps.marker.AdvancedMarkerElement) {
            const adminMarker = new window.google.maps.marker.AdvancedMarkerElement({
              position: location,
              map: map,
              title: 'Your Admin Location'
            });
          } else {
            // Fallback to regular marker if AdvancedMarkerElement is not available
            const adminMarker = new window.google.maps.Marker({
              position: location,
              map: map,
              title: 'Your Admin Location',
              icon: {
                url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                  <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="16" cy="16" r="14" fill="#dc2626" stroke="white" stroke-width="3"/>
                    <text x="16" y="20" text-anchor="middle" fill="white" font-size="12" font-weight="bold">A</text>
                  </svg>
                `),
                scaledSize: new window.google.maps.Size(32, 32),
                anchor: new window.google.maps.Point(16, 16)
              }
            });

            const infoWindow = new window.google.maps.InfoWindow({
              content: `
                <div style="padding: 8px; font-family: Arial, sans-serif;">
                  <div style="font-weight: bold; color: #dc2626;">👨‍💼 Admin Location</div>
                  <div style="font-size: 12px; color: #6b7280; margin: 4px 0;">Live GPS Position</div>
                  <div style="font-size: 12px; margin: 2px 0;">
                    📍 ${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}
                  </div>
                </div>
              `
            });

            adminMarker.addListener('click', () => {
              infoWindow.open(map, adminMarker);
            });
          }


          // The following line was causing issues as it was attempting to set state for a marker that might not exist or was already handled.
          // setAdminMarker(marker); // Remove this line to avoid potential errors.
          console.log('📍 Admin location added to Dashboard map:', location);
        },
        (error) => {
          console.log('📍 Admin location unavailable:', error.message);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000
        }
      );
    }
  }, [map, isMapLoaded]);

  // Update markers when visibility toggles change
  useEffect(() => {
    if (map && isMapLoaded) {
      updateMarkers();
    }
  }, [showDrivers, showRiders, map, isMapLoaded]);

  // Update map when market changes
  useEffect(() => {
    if (selectedMarket && map && isMapLoaded) {
      updateMapForMarket();
    }
  }, [selectedMarket, map, isMapLoaded]);

  // Update radius circle when radius changes
  useEffect(() => {
    if (map && isMapLoaded) {
      updateRadiusCircle();
    }
  }, [marketRadius, selectedMarket, map, isMapLoaded]);

  const initializeGoogleMaps = () => {
    // Prevent multiple initializations during hot reload
    if (map || (window.google && window.google.maps && isMapLoaded)) {
      console.log('🗺️ Dashboard map already initialized - skipping');
      return;
    }

    if (window.google && window.google.maps) {
      initializeMap();
      return;
    }

    // Remove any existing broken scripts first
    const existingScripts = document.querySelectorAll('script[src*="maps.googleapis.com"]');
    existingScripts.forEach(script => {
      if (script.src.includes('%VITE_GMAPS_KEY%') || script.src.includes('YOUR_GOOGLE_MAPS_API_KEY')) {
        console.log('🗺️ Removing broken Google Maps script');
        script.remove();
      }
    });

    // Check if a valid script already exists
    const validScript = document.querySelector('script[src*="maps.googleapis.com"][src*="AIza"]');
    if (validScript) {
      console.log('🗺️ Valid Google Maps script already loaded - waiting for initialization');
      if (window.google && window.google.maps) {
        initializeMap();
      }
      return;
    }

    const apiKey = process.env.GMAPS_KEY || import.meta.env.VITE_GMAPS_KEY;

    if (!apiKey || apiKey === 'YOUR_GOOGLE_MAPS_API_KEY') {
      console.error('❌ Google Maps API key not found. Please check your Replit Secrets.');
      setIsMapLoaded(false);
      return;
    }

    console.log('🗺️ Loading Google Maps API with key:', apiKey.substring(0, 10) + '...');

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry,visualization&callback=initDashboardMap&loading=async`;
    script.async = true;
    script.defer = true;

    window.initDashboardMap = () => {
      console.log('✅ Google Maps API loaded successfully for dashboard');
      initializeMap();
    };

    script.onerror = (error) => {
      console.error('❌ Failed to load Google Maps API:', error);
      setIsMapLoaded(false);
    };

    document.head.appendChild(script);
  };

  const initializeMap = () => {
    if (!mapRef.current || !window.google || !window.google.maps) {
      console.error('Map container or Google Maps API not available');
      return;
    }

    try {
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        center: adminLocation || (selectedMarket ? selectedMarket.center : { lat: 36.3729, lng: -94.2088 }), // Use admin location or Bentonville, AR
        zoom: selectedMarket ? selectedMarket.zoom : 4,
        mapTypeId: 'roadmap',
        styles: [
          {
            "featureType": "poi",
            "elementType": "labels",
            "stylers": [{ "visibility": "off" }]
          },
          {
            "featureType": "transit",
            "elementType": "labels",
            "stylers": [{ "visibility": "off" }]
          }
        ],
        disableDefaultUI: true,
        zoomControl: true,
        mapTypeControl: true,
        streetViewControl: false,
        fullscreenControl: true,
        gestureHandling: 'cooperative',
      });

      setMap(mapInstance);
      setIsMapLoaded(true);
      console.log('Dashboard map initialized');

      // Add initial markers
      updateMarkers(mapInstance);

    } catch (error) {
      console.error('Error initializing dashboard map:', error);
      setIsMapLoaded(false);
    }
  };

  const updateMarkers = (mapInstance?: any) => {
    const currentMap = mapInstance || map;
    if (!currentMap || !window.google) return;

    // Clear existing markers
    driverMarkers.forEach(marker => marker.setMap(null));
    riderMarkers.forEach(marker => marker.setMap(null));

    const newDriverMarkers: any[] = [];
    const newRiderMarkers: any[] = [];

    // Add driver markers
    if (showDrivers && selectedMarket) {
      realDrivers.forEach(driver => {
        const color = driver.status === 'available' ? '#10b981' :
                     driver.status === 'busy' ? '#f59e0b' : '#6b7280';

        const icon = {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <g transform="rotate(${driver.heading} 16 16)">
                <circle cx="16" cy="16" r="14" fill="${color}" stroke="white" stroke-width="2"/>
                <polygon points="16,8 20,20 16,16 12,20" fill="white"/>
              </g>
            </svg>
          `),
          scaledSize: new window.google.maps.Size(32, 32),
          anchor: new window.google.maps.Point(16, 16)
        };

        const marker = new window.google.maps.Marker({
          position: { lat: driver.lat, lng: driver.lng },
          map: currentMap,
          icon: icon,
          title: `Driver: ${driver.name}`
        });

        const infoWindow = new window.google.maps.InfoWindow({
          content: `
            <div style="padding: 8px; font-family: Arial, sans-serif;">
              <div style="font-weight: bold; color: #1f2937;">🚗 ${driver.name}</div>
              <div style="font-size: 12px; color: #6b7280; margin: 4px 0;">ID: ${driver.id}</div>
              <div style="font-size: 12px; margin: 2px 0;">
                <span style="color: ${color}; font-weight: bold;">●</span> ${driver.status.toUpperCase()}
              </div>
              <div style="font-size: 12px; margin: 2px 0;">
                ⭐ ${driver.rating} rating
              </div>
            </div>
          `
        });

        marker.addListener('click', () => {
          infoWindow.open(currentMap, marker);
        });

        newDriverMarkers.push(marker);
      });
    }

    // Add rider markers
    if (showRiders && selectedMarket) {
      realRiders.forEach(rider => {
        const color = rider.status === 'waiting' ? '#ef4444' :
                     rider.status === 'matched' ? '#f59e0b' : '#3b82f6';

        const icon = {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="24" height="30" viewBox="0 0 24 30" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 0C5.372 0 0 5.372 0 12c0 12 12 18 12 18s12-6 12-18C24 5.372 18.628 0 12 0z" fill="${color}"/>
              <circle cx="12" cy="12" r="6" fill="white"/>
              <text x="12" y="16" text-anchor="middle" fill="${color}" font-size="8" font-weight="bold">👤</text>
            </svg>
          `),
          scaledSize: new window.google.maps.Size(24, 30),
          anchor: new window.google.maps.Point(12, 30)
        };

        const marker = new window.google.maps.Marker({
          position: { lat: rider.lat, lng: rider.lng },
          map: currentMap,
          icon: icon,
          title: `Rider: ${rider.name}`
        });

        const infoWindow = new window.google.maps.InfoWindow({
          content: `
            <div style="padding: 8px; font-family: Arial, sans-serif;">
              <div style="font-weight: bold; color: #1f2937;">👤 ${rider.name}</div>
              <div style="font-size: 12px; color: #6b7280; margin: 4px 0;">ID: ${rider.id}</div>
              <div style="font-size: 12px; margin: 2px 0;">
                <span style="color: ${color}; font-weight: bold;">●</span> ${rider.status.toUpperCase()}
              </div>
              <div style="font-size: 12px; margin: 2px 0;">
                📍 To: ${rider.destination}
              </div>
            </div>
          `
        });

        marker.addListener('click', () => {
          infoWindow.open(currentMap, marker);
        });

        newRiderMarkers.push(marker);
      });
    }

    setDriverMarkers(newDriverMarkers);
    setRiderMarkers(newRiderMarkers);
  };

  const updateMapForMarket = () => {
    if (!map || !window.google || !selectedMarket) return;

    // Update map center and zoom
    map.setCenter(selectedMarket.center);
    map.setZoom(selectedMarket.zoom);

    // Update radius
    setMarketRadius(selectedMarket.radius);

    // Clear and update markers for new market
    updateMarkers();
    updateRadiusCircle();
  };

  const updateRadiusCircle = () => {
    if (!map || !window.google || !selectedMarket) return;

    // Remove existing circle
    if (radiusCircle) {
      radiusCircle.setMap(null);
    }

    // Create new radius circle
    const circle = new window.google.maps.Circle({
      strokeColor: '#3b82f6',
      strokeOpacity: 0.6,
      strokeWeight: 2,
      fillColor: '#3b82f6',
      fillOpacity: 0.1,
      map: map,
      center: selectedMarket.center,
      radius: marketRadius * 1609.34 // Convert miles to meters
    });

    setRadiusCircle(circle);
  };

  const handleMarketChange = (marketId: string) => {
    const market = availableMarkets.find(m => m.id === marketId);
    if (market) {
      setSelectedMarket(market);
    }
  };

  const handleRadiusChange = (radius: number) => {
    setMarketRadius(radius);
    setSelectedMarket(prev => prev ? { ...prev, radius } : null);
  };

  return (
    <div>
      {/* Market Selector */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '20px',
        marginBottom: '24px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        border: '1px solid #e2e8f0'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr auto',
          gap: '20px',
          alignItems: 'end'
        }}>
          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '8px'
            }}>
              Select Market
            </label>
            <select
              value={selectedMarket?.id || ''}
              onChange={(e) => {
                const market = availableMarkets.find(m => m.id === e.target.value);
                if (market) setSelectedMarket(market);
              }}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid #e5e7eb',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '500',
                backgroundColor: 'white',
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              {availableMarkets.map(market => (
                <option key={market.id} value={market.id}>
                  {market.city}, {market.state}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '8px'
            }}>
              Service Radius: {marketRadius} miles
            </label>
            <input
              type="range"
              min="5"
              max="50"
              step="1"
              value={marketRadius}
              onChange={(e) => handleRadiusChange(Number(e.target.value))}
              style={{
                width: '100%',
                height: '6px',
                borderRadius: '5px',
                background: '#e5e7eb',
                outline: 'none',
                cursor: 'pointer'
              }}
            />
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '12px',
              color: '#6b7280',
              marginTop: '4px'
            }}>
              <span>5 miles</span>
              <span>50 miles</span>
            </div>
          </div>

          <div style={{
            background: '#f8fafc',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Coverage Area</div>
            <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>
              {(Math.PI * marketRadius * marketRadius).toFixed(0)} mi²
            </div>
            <div style={{ fontSize: '11px', color: '#6b7280' }}>
              {selectedMarket?.timezone || 'N/A'}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Map Section */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '20px',
        marginBottom: '24px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        border: '1px solid #e2e8f0'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px'
        }}>
          <div>
            <h2 style={{
              fontSize: '20px',
              fontWeight: '700',
              color: '#1e293b',
              margin: '0 0 4px 0'
            }}>
              Live Activity Map
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#64748b',
              margin: 0
            }}>
              Real-time overview of riders and drivers in the trade area
            </p>
          </div>

          {/* Map Controls */}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              onClick={() => setShowDrivers(!showDrivers)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 12px',
                backgroundColor: showDrivers ? '#10b981' : '#f1f5f9',
                color: showDrivers ? 'white' : '#64748b',
                border: `2px solid ${showDrivers ? '#10b981' : '#e2e8f0'}`,
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {showDrivers ? <Eye size={14} /> : <EyeOff size={14} />}
              Drivers ({realDrivers.filter(d => d.status !== 'offline').length})
            </button>

            <button
              onClick={() => setShowRiders(!showRiders)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 12px',
                backgroundColor: showRiders ? '#3b82f6' : '#f1f5f9',
                color: showRiders ? 'white' : '#64748b',
                border: `2px solid ${showRiders ? '#3b82f6' : '#e2e8f0'}`,
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {showRiders ? <Eye size={14} /> : <EyeOff size={14} />}
              Riders ({realRiders.length})
            </button>
          </div>
        </div>

        {/* Map Container */}
        <div style={{
          height: '400px',
          position: 'relative',
          backgroundColor: '#f8fafc',
          borderRadius: '12px',
          border: '2px solid #e2e8f0',
          overflow: 'hidden'
        }}>
          <div ref={mapRef} style={{ width: '100%', height: '100%' }} />

          {!isMapLoaded && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              textAlign: 'center',
              padding: '20px'
            }}>
              <div>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>🗺️</div>
                <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Loading Live Map...</div>
                <div style={{ fontSize: '14px', opacity: 0.8 }}>Connecting to Google Maps</div>
              </div>
            </div>
          )}

          {mapError && (
            <GoogleMapsError error={mapError} />
          )}

          {/* Map Legend */}
          {isMapLoaded && (
            <div style={{
              position: 'absolute',
              bottom: '16px',
              left: '16px',
              background: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(10px)',
              padding: '12px',
              borderRadius: '8px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              fontSize: '12px'
            }}>
              <div style={{ fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>Legend</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#10b981' }}></div>
                  <span>Available Drivers</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#f59e0b' }}></div>
                  <span>Busy Drivers</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#ef4444' }}></div>
                  <span>Waiting Riders</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#3b82f6' }}></div>
                  <span>Active Rides</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#dc2626' }}></div>
                  <span>Admin Location</span>
                </div>
              </div>
            </div>
          )}

          {/* Live Stats Overlay */}
          {isMapLoaded && (
            <div style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              background: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(10px)',
              padding: '12px',
              borderRadius: '8px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              fontSize: '12px'
            }}>
              <div style={{ fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>Live Stats</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <div>🚗 {realDrivers.filter(d => d.status === 'available').length} Available</div>
                <div>🟡 {realDrivers.filter(d => d.status === 'busy').length} Busy</div>
                <div>👤 {realRiders.filter(r => r.status === 'waiting').length} Waiting</div>
                <div>🚗 {realRiders.filter(r => r.status === 'riding').length} Active Rides</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="stat-card">
              <div className="stat-header">
                <span className="stat-title">{stat.title}</span>
                <div className="stat-icon" style={{ backgroundColor: `${stat.color}20`, color: stat.color }}>
                  <Icon size={24} />
                </div>
              </div>
              <div className="stat-value">{stat.value}</div>
              <div className={`stat-change ${stat.positive ? 'positive' : 'negative'}`}>
                <TrendingUp size={12} />
                {stat.change}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts and Activity Feed */}
      <div className="dashboard-grid">
        <div className="chart-card">
          <h3 className="chart-title">Rides Today</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="rides"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="activity-feed">
          <div className="activity-header">
            <h3 className="chart-title">Recent Activity</h3>
          </div>
          <div className="activity-list">
            {activities.map((activity) => (
              <div key={activity.id} className="activity-item">
                <div className="activity-avatar">
                  {activity.avatar}
                </div>
                <div className="activity-content">
                  <div className="activity-text">
                    <strong>{activity.user}</strong> {activity.action}
                  </div>
                  <div className="activity-time">{activity.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* QR Codes for Mobile Apps */}
        <div className="qr-code-card">
          <h3 className="chart-title">Mobile App QR Codes</h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '20px',
            padding: '10px'
          }}>
            <div style={{ textAlign: 'center' }}>
              <h4 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#1e293b',
                marginBottom: '12px'
              }}>
                🚗 Driver App
              </h4>
              <QRCodeGenerator url={`${window.location.origin}/driver`} size={150} />
            </div>
            <div style={{ textAlign: 'center' }}>
              <h4 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#1e293b',
                marginBottom: '12px'
              }}>
                👤 Rider App
              </h4>
              <QRCodeGenerator url={`${window.location.origin}/rider`} size={150} />
            </div>
          </div>
          <div style={{
            marginTop: '16px',
            padding: '12px',
            backgroundColor: '#f0f9ff',
            borderRadius: '8px',
            border: '1px solid #0ea5e9',
            textAlign: 'center'
          }}>
            <p style={{
              fontSize: '12px',
              color: '#0369a1',
              margin: 0,
              fontWeight: '500'
            }}>
              📱 Scan these codes with mobile devices to access the apps directly
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;