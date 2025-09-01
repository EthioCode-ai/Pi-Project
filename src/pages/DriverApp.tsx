
import React, { useState, useEffect, useRef } from 'react';
import { 
  MapPin, 
  Navigation, 
  Clock, 
  Phone, 
  MessageCircle, 
  Star, 
  User, 
  Menu,
  Settings,
  DollarSign,
  Battery,
  Wifi,
  Volume2,
  Eye,
  EyeOff,
  Power,
  Calendar,
  TrendingUp,
  Award,
  Target,
  Navigation2
} from 'lucide-react';

declare global {
  interface Window {
    google: any;
    initDriverMap: () => void;
  }
}

interface RideRequest {
  id: string;
  rider: {
    name: string;
    rating: number;
    photo?: string;
  };
  pickup: {
    address: string;
    lat: number;
    lng: number;
  };
  destination: {
    address: string;
    lat: number;
    lng: number;
  };
  fare: number;
  distance: string;
  estimatedTime: string;
  urgency: 'low' | 'medium' | 'high';
  surge?: {
    isActive: boolean;
    multiplier: number;
  };
}

interface DriverStats {
  todayEarnings: number;
  todayTrips: number;
  onlineTime: string;
  rating: number;
  acceptanceRate: number;
  completionRate: number;
}

export default function DriverApp() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number} | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [currentRide, setCurrentRide] = useState<any>(null);
  const [rideRequests, setRideRequests] = useState<RideRequest[]>([]);
  const [showRequests, setShowRequests] = useState(true);
  const [activePanel, setActivePanel] = useState<'none' | 'earnings' | 'settings' | 'profile' | 'navigation'>('none');
  const [batteryLevel, setBatteryLevel] = useState(85);
  const [isCharging, setIsCharging] = useState(false);
  const [networkStatus, setNetworkStatus] = useState('strong');
  const [driverStats, setDriverStats] = useState<DriverStats>({
    todayEarnings: 102.50,
    todayTrips: 8,
    onlineTime: '6h 23m',
    rating: 4.9,
    acceptanceRate: 95,
    completionRate: 98
  });

  // Initialize everything
  useEffect(() => {
    console.log('🚗 Driver App initializing...');
    initializeGoogleMaps();
    getCurrentLocation();
    startRideRequestSimulation();
    startBatteryMonitoring();
    loadDriverStats();
  }, []);

  const initializeGoogleMaps = () => {
    if (window.google && window.google.maps && map) {
      console.log('🗺️ Driver Google Maps already initialized');
      return;
    }

    if (window.google && window.google.maps) {
      initializeMap();
      return;
    }

    // Remove any existing broken scripts
    const existingScripts = document.querySelectorAll('script[src*="maps.googleapis.com"]');
    existingScripts.forEach(script => {
      if (script.src.includes('%VITE_GMAPS_KEY%') || script.src.includes('YOUR_GOOGLE_MAPS_API_KEY')) {
        console.log('🗺️ Removing broken Google Maps script from Driver App');
        script.remove();
      }
    });

    // Check if valid script exists
    const validScript = document.querySelector('script[src*="maps.googleapis.com"][src*="AIza"]');
    if (validScript) {
      console.log('🗺️ Valid Google Maps script found - waiting for Driver App initialization');
      if (window.google && window.google.maps) {
        initializeMap();
      }
      return;
    }

    const apiKey = process.env.GMAPS_KEY || import.meta.env.VITE_GMAPS_KEY;
    
    if (!apiKey || apiKey === 'YOUR_GOOGLE_MAPS_API_KEY') {
      console.error('❌ Google Maps API key not found for Driver App');
      setIsMapLoaded(false);
      return;
    }

    console.log('🗺️ Loading Google Maps API for Driver App with key:', apiKey.substring(0, 10) + '...');
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry&callback=initDriverMap&loading=async`;
    script.async = true;
    script.defer = true;

    window.initDriverMap = () => {
      console.log('✅ Google Maps API loaded for Driver App');
      initializeMap();
    };

    script.onerror = (error) => {
      console.error('❌ Failed to load Google Maps API for Driver App:', error);
      setIsMapLoaded(false);
    };

    document.head.appendChild(script);
  };

  const initializeMap = () => {
    if (!mapRef.current || !window.google || !window.google.maps) {
      console.error('Map container or Google Maps API not available for Driver App');
      return;
    }

    try {
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        center: { lat: 36.3729, lng: -94.2088 }, // Bentonville, AR
        zoom: 15,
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
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        gestureHandling: 'cooperative',
      });

      setMap(mapInstance);
      setIsMapLoaded(true);
      console.log('✅ Driver App map initialized');

    } catch (error) {
      console.error('❌ Error initializing Driver App map:', error);
      setIsMapLoaded(false);
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      console.error('❌ Geolocation not supported');
      const fallback = { lat: 36.3729, lng: -94.2088 };
      setCurrentLocation(fallback);
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 30000
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };

        console.log('✅ Driver location obtained:', location);
        setCurrentLocation(location);

        if (map) {
          map.setCenter(location);
          addDriverLocationMarker(location);
        }

        showNotification('📍 Location updated successfully', 'success');
      },
      (error) => {
        console.error('❌ Driver location error:', error);
        const fallback = { lat: 36.3729, lng: -94.2088 };
        setCurrentLocation(fallback);

        if (map) {
          map.setCenter(fallback);
          addDriverLocationMarker(fallback);
        }

        showNotification('📍 Using approximate location', 'warning');
      },
      options
    );
  };

  const addDriverLocationMarker = (location: {lat: number, lng: number}) => {
    if (!map || !window.google) return;

    // Create driver marker
    new window.google.maps.Marker({
      position: location,
      map: map,
      title: 'Your Location',
      icon: {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
          <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
            <circle cx="16" cy="16" r="14" fill="#10b981" stroke="white" stroke-width="3"/>
            <text x="16" y="20" text-anchor="middle" fill="white" font-size="12" font-weight="bold">🚗</text>
          </svg>
        `),
        scaledSize: new window.google.maps.Size(32, 32),
        anchor: new window.google.maps.Point(16, 16)
      }
    });

    // Add service area circle
    new window.google.maps.Circle({
      strokeColor: '#10b981',
      strokeOpacity: 0.4,
      strokeWeight: 2,
      fillColor: '#10b981',
      fillOpacity: 0.1,
      map: map,
      center: location,
      radius: 8000 // 8km radius
    });
  };

  const startRideRequestSimulation = () => {
    // Generate initial ride requests
    const mockRequests: RideRequest[] = [
      {
        id: 'REQ_001',
        rider: { name: 'Sarah M.', rating: 4.8 },
        pickup: { 
          address: 'Walmart Supercenter, Bentonville', 
          lat: 36.3729, 
          lng: -94.2088 
        },
        destination: { 
          address: 'Crystal Bridges Museum', 
          lat: 36.3820, 
          lng: -94.2108 
        },
        fare: 12.50,
        distance: '2.3 mi',
        estimatedTime: '8 min',
        urgency: 'medium',
        surge: { isActive: false, multiplier: 1.0 }
      }
    ];

    setRideRequests(mockRequests);

    // Simulate new requests coming in
    const interval = setInterval(() => {
      if (Math.random() > 0.7) { // 30% chance every 10 seconds
        const newRequest = generateRandomRideRequest();
        setRideRequests(prev => [...prev, newRequest]);
        showNotification('🚗 New ride request!', 'info');
        
        // Auto-remove old requests after 2 minutes
        setTimeout(() => {
          setRideRequests(prev => prev.filter(req => req.id !== newRequest.id));
        }, 120000);
      }
    }, 10000);

    return () => clearInterval(interval);
  };

  const generateRandomRideRequest = (): RideRequest => {
    const riders = ['Alex R.', 'Emma W.', 'Mike T.', 'Lisa K.', 'John D.', 'Anna B.'];
    const pickupLocations = [
      { address: 'Downtown Square', lat: 36.3698, lng: -94.2087 },
      { address: 'Bentonville High School', lat: 36.3645, lng: -94.2234 },
      { address: 'The Momentary', lat: 36.3712, lng: -94.2156 },
      { address: 'Bentonville Community Center', lat: 36.3756, lng: -94.2298 }
    ];
    const destinations = [
      { address: 'Crystal Bridges Museum', lat: 36.3820, lng: -94.2108 },
      { address: 'Bentonville Airport', lat: 36.3542, lng: -94.2275 },
      { address: 'Market Street', lat: 36.3689, lng: -94.2077 },
      { address: 'Lawrence Plaza', lat: 36.3734, lng: -94.2089 }
    ];

    const pickup = pickupLocations[Math.floor(Math.random() * pickupLocations.length)];
    const destination = destinations[Math.floor(Math.random() * destinations.length)];
    const distance = calculateDistance(pickup.lat, pickup.lng, destination.lat, destination.lng);
    const fare = 2.50 + (distance * 1.25) + Math.random() * 5;
    const hasSurge = Math.random() > 0.8;

    return {
      id: `REQ_${Date.now()}`,
      rider: { 
        name: riders[Math.floor(Math.random() * riders.length)], 
        rating: 4.5 + Math.random() * 0.5 
      },
      pickup,
      destination,
      fare: hasSurge ? fare * 1.5 : fare,
      distance: `${distance.toFixed(1)} mi`,
      estimatedTime: `${Math.max(5, Math.round(distance * 2))} min`,
      urgency: Math.random() > 0.6 ? 'high' : 'medium',
      surge: { 
        isActive: hasSurge, 
        multiplier: hasSurge ? 1.5 : 1.0 
      }
    };
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 3959; // Earth's radius in miles
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const deg2rad = (deg: number) => deg * (Math.PI/180);

  const startBatteryMonitoring = () => {
    // Simulate battery monitoring
    const updateBattery = () => {
      if (isCharging) {
        setBatteryLevel(prev => Math.min(100, prev + 1));
      } else {
        setBatteryLevel(prev => Math.max(0, prev - 0.1));
      }
    };

    const interval = setInterval(updateBattery, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  };

  const loadDriverStats = async () => {
    try {
      const response = await fetch('/api/drivers/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('driverToken') || 'demo-driver-token'}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setDriverStats(data.stats);
      }
    } catch (error) {
      console.error('Failed to load driver stats:', error);
    }
  };

  const toggleOnlineStatus = async () => {
    const newStatus = !isOnline;
    setIsOnline(newStatus);

    try {
      await fetch('/api/drivers/status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('driverToken') || 'demo-driver-token'}`
        },
        body: JSON.stringify({ isOnline: newStatus })
      });

      showNotification(
        newStatus ? '✅ You are now online and accepting rides' : '⭕ You are now offline',
        newStatus ? 'success' : 'info'
      );
    } catch (error) {
      console.error('Failed to update online status:', error);
      setIsOnline(!newStatus); // Revert on error
    }
  };

  const acceptRide = async (request: RideRequest) => {
    try {
      const response = await fetch('/api/rides/accept', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('driverToken') || 'demo-driver-token'}`
        },
        body: JSON.stringify({ rideId: request.id })
      });

      if (response.ok) {
        setCurrentRide(request);
        setRideRequests(prev => prev.filter(req => req.id !== request.id));
        showNotification('✅ Ride accepted! Navigate to pickup location', 'success');
        
        // Add route to map
        if (map && currentLocation) {
          addRouteToMap(currentLocation, request.pickup, request.destination);
        }
      } else {
        showNotification('❌ Failed to accept ride. It may have been taken by another driver.', 'error');
        setRideRequests(prev => prev.filter(req => req.id !== request.id));
      }
    } catch (error) {
      console.error('Error accepting ride:', error);
      showNotification('❌ Network error. Please try again.', 'error');
    }
  };

  const declineRide = (requestId: string) => {
    setRideRequests(prev => prev.filter(req => req.id !== requestId));
    showNotification('⭕ Ride request declined', 'info');
  };

  const addRouteToMap = (start: {lat: number, lng: number}, pickup: {lat: number, lng: number}, destination: {lat: number, lng: number}) => {
    if (!map || !window.google) return;

    const directionsService = new window.google.maps.DirectionsService();
    const directionsRenderer = new window.google.maps.DirectionsRenderer({
      suppressMarkers: true,
      polylineOptions: {
        strokeColor: '#3b82f6',
        strokeWeight: 4,
        strokeOpacity: 0.8
      }
    });
    directionsRenderer.setMap(map);

    // Route to pickup
    directionsService.route({
      origin: start,
      destination: pickup,
      travelMode: window.google.maps.TravelMode.DRIVING,
    }, (result: any, status: any) => {
      if (status === 'OK') {
        directionsRenderer.setDirections(result);
        
        // Add pickup marker
        new window.google.maps.Marker({
          position: pickup,
          map: map,
          title: 'Pickup Location',
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg width="24" height="30" viewBox="0 0 24 30" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 0C5.372 0 0 5.372 0 12c0 12 12 18 12 18s12-6 12-18C24 5.372 18.628 0 12 0z" fill="#10b981"/>
                <circle cx="12" cy="12" r="6" fill="white"/>
                <text x="12" y="16" text-anchor="middle" fill="#10b981" font-size="8" font-weight="bold">P</text>
              </svg>
            `),
            scaledSize: new window.google.maps.Size(24, 30),
            anchor: new window.google.maps.Point(12, 30)
          }
        });

        // Add destination marker
        new window.google.maps.Marker({
          position: destination,
          map: map,
          title: 'Destination',
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg width="24" height="30" viewBox="0 0 24 30" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 0C5.372 0 0 5.372 0 12c0 12 12 18 12 18s12-6 12-18C24 5.372 18.628 0 12 0z" fill="#ef4444"/>
                <circle cx="12" cy="12" r="6" fill="white"/>
                <text x="12" y="16" text-anchor="middle" fill="#ef4444" font-size="8" font-weight="bold">D</text>
              </svg>
            `),
            scaledSize: new window.google.maps.Size(24, 30),
            anchor: new window.google.maps.Point(12, 30)
          }
        });
      }
    });
  };

  const showNotification = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    const colors = {
      success: '#10b981',
      error: '#ef4444',
      warning: '#f59e0b',
      info: '#3b82f6'
    };

    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: ${colors[type]};
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 14px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      z-index: 10000;
      animation: slideDown 0.3s ease-out;
      max-width: 350px;
      text-align: center;
    `;

    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
    }, 4000);
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  return (
    <div style={{
      maxWidth: '450px',
      margin: '0 auto',
      height: '100vh',
      backgroundColor: '#f8fafc',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    }}>
      {/* Status Bar */}
      <div style={{
        backgroundColor: '#1e293b',
        color: 'white',
        padding: '8px 16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '12px',
        fontWeight: '600'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>📱 9:42 AM</span>
          <span style={{ color: '#10b981' }}>●</span>
          <span>Online & Ready to Drive</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Wifi size={14} color={networkStatus === 'strong' ? '#10b981' : '#f59e0b'} />
          <span>{batteryLevel}%</span>
          <Battery size={14} color={batteryLevel > 20 ? '#10b981' : '#ef4444'} />
          {isCharging && <span style={{ color: '#f59e0b' }}>⚡</span>}
        </div>
      </div>

      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        color: 'white',
        padding: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <button
          onClick={() => setActivePanel(activePanel === 'none' ? 'settings' : 'none')}
          style={{
            background: 'rgba(255,255,255,0.1)',
            border: 'none',
            borderRadius: '8px',
            padding: '8px',
            color: 'white',
            cursor: 'pointer'
          }}
        >
          <Menu size={20} />
        </button>

        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '24px', fontWeight: '700', margin: 0 }}>π</h1>
          <p style={{ fontSize: '12px', opacity: 0.9, margin: 0 }}>Driver</p>
        </div>

        <button
          onClick={toggleOnlineStatus}
          style={{
            background: isOnline ? 'rgba(255,255,255,0.1)' : '#ef4444',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 12px',
            color: 'white',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <Power size={16} />
          {isOnline ? 'Go Offline' : 'Go Online'}
        </button>
      </div>

      {/* Online Status Banner */}
      {isOnline && (
        <div style={{
          backgroundColor: '#10b981',
          color: 'white',
          padding: '12px 16px',
          textAlign: 'center',
          fontSize: '14px',
          fontWeight: '600',
          animation: 'pulse 2s infinite'
        }}>
          <span style={{ marginRight: '8px' }}>🟢</span>
          Online & Ready to Drive
          <button
            onClick={toggleOnlineStatus}
            style={{
              marginLeft: '16px',
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '6px',
              padding: '4px 8px',
              color: 'white',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            Go Offline
          </button>
        </div>
      )}

      {/* Map Container */}
      <div style={{ flex: 1, position: 'relative' }}>
        <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
        
        {!isMapLoaded && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            textAlign: 'center'
          }}>
            <div>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🗺️</div>
              <div style={{ fontSize: '18px', fontWeight: '600' }}>Loading Driver Map...</div>
            </div>
          </div>
        )}

        {/* Map Overlay Controls */}
        <div style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          <button
            onClick={getCurrentLocation}
            style={{
              background: 'rgba(255,255,255,0.9)',
              border: 'none',
              borderRadius: '8px',
              padding: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              cursor: 'pointer'
            }}
            title="Update My Location"
          >
            <Navigation size={20} color="#10b981" />
          </button>

          <button
            onClick={() => setShowRequests(!showRequests)}
            style={{
              background: 'rgba(255,255,255,0.9)',
              border: 'none',
              borderRadius: '8px',
              padding: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              cursor: 'pointer'
            }}
            title={showRequests ? 'Hide Requests' : 'Show Requests'}
          >
            {showRequests ? <EyeOff size={20} color="#6b7280" /> : <Eye size={20} color="#6b7280" />}
          </button>
        </div>

        {/* Earnings Summary Overlay */}
        <div style={{
          position: 'absolute',
          top: '16px',
          left: '16px',
          background: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(10px)',
          padding: '12px',
          borderRadius: '12px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          minWidth: '200px'
        }}>
          <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Today's Summary</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '8px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: '700', color: '#10b981' }}>
                ${driverStats.todayEarnings.toFixed(2)}
              </div>
              <div style={{ fontSize: '10px', color: '#6b7280' }}>Earned</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: '700', color: '#3b82f6' }}>
                {driverStats.todayTrips}
              </div>
              <div style={{ fontSize: '10px', color: '#6b7280' }}>Trips</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: '700', color: '#f59e0b' }}>
                {driverStats.onlineTime}
              </div>
              <div style={{ fontSize: '10px', color: '#6b7280' }}>Online</div>
            </div>
          </div>
          <button
            onClick={() => setActivePanel('earnings')}
            style={{
              width: '100%',
              padding: '6px',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            📊 View Details
          </button>
        </div>
      </div>

      {/* Ride Requests */}
      {showRequests && rideRequests.length > 0 && (
        <div style={{
          position: 'absolute',
          bottom: '20px',
          left: '16px',
          right: '16px',
          maxHeight: '300px',
          overflowY: 'auto'
        }}>
          {rideRequests.map((request) => (
            <div key={request.id} style={{
              backgroundColor: 'white',
              borderRadius: '16px',
              padding: '16px',
              marginBottom: '12px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
              border: `3px solid ${getUrgencyColor(request.urgency)}`,
              animation: 'slideUp 0.3s ease-out'
            }}>
              {/* Request Header */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px'
              }}>
                <div style={{
                  padding: '4px 8px',
                  backgroundColor: '#f0fdf4',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#10b981'
                }}>
                  🚗 New Ride Request
                </div>
                {request.surge?.isActive && (
                  <div style={{
                    padding: '4px 8px',
                    backgroundColor: '#fef2f2',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#ef4444'
                  }}>
                    🔥 {request.surge.multiplier}x Surge
                  </div>
                )}
              </div>

              {/* Rider Info */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '12px'
              }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  backgroundColor: '#3b82f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '16px',
                  fontWeight: '600'
                }}>
                  {request.rider.name.charAt(0)}
                </div>
                <div>
                  <div style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937' }}>
                    {request.rider.name}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '14px', color: '#6b7280' }}>
                    <Star size={12} fill="#fbbf24" color="#fbbf24" />
                    {request.rider.rating.toFixed(1)}
                  </div>
                </div>
              </div>

              {/* Route Info */}
              <div style={{ marginBottom: '12px' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '6px',
                  fontSize: '14px'
                }}>
                  <MapPin size={16} color="#10b981" />
                  <span style={{ fontWeight: '600', color: '#1f2937' }}>Pickup:</span>
                  <span style={{ color: '#6b7280' }}>{request.pickup.address}</span>
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px'
                }}>
                  <Navigation size={16} color="#ef4444" />
                  <span style={{ fontWeight: '600', color: '#1f2937' }}>Drop-off:</span>
                  <span style={{ color: '#6b7280' }}>{request.destination.address}</span>
                </div>
              </div>

              {/* Trip Details */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '12px',
                marginBottom: '16px',
                padding: '12px',
                backgroundColor: '#f8fafc',
                borderRadius: '8px'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#10b981' }}>
                    ${request.fare.toFixed(2)}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Estimated</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#3b82f6' }}>
                    {request.distance}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Distance</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#f59e0b' }}>
                    {request.estimatedTime}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>ETA</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => declineRide(request.id)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: '#f3f4f6',
                    color: '#6b7280',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Decline
                </button>
                <button
                  onClick={() => acceptRide(request)}
                  style={{
                    flex: 2,
                    padding: '12px',
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  ✅ Accept Ride
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Active Ride Panel */}
      {currentRide && (
        <div style={{
          position: 'absolute',
          bottom: '20px',
          left: '16px',
          right: '16px',
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '20px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
          border: '3px solid #10b981'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', margin: 0, color: '#1f2937' }}>
              🚗 Active Ride
            </h3>
            <div style={{
              padding: '4px 8px',
              backgroundColor: '#f0fdf4',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: '600',
              color: '#10b981'
            }}>
              En Route to Pickup
            </div>
          </div>

          {/* Rider Info */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '16px',
            padding: '12px',
            backgroundColor: '#f8fafc',
            borderRadius: '8px'
          }}>
            <div style={{
              width: '50px',
              height: '50px',
              borderRadius: '50%',
              backgroundColor: '#3b82f6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '20px',
              fontWeight: '600'
            }}>
              {currentRide.rider.name.charAt(0)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937' }}>
                {currentRide.rider.name}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '14px', color: '#6b7280' }}>
                <Star size={14} fill="#fbbf24" color="#fbbf24" />
                {currentRide.rider.rating.toFixed(1)} rating
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button style={{
                padding: '8px',
                backgroundColor: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer'
              }}>
                <Phone size={16} />
              </button>
              <button style={{
                padding: '8px',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer'
              }}>
                <MessageCircle size={16} />
              </button>
            </div>
          </div>

          {/* Trip Details */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '12px',
            marginBottom: '16px'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: '700', color: '#10b981' }}>
                ${currentRide.fare.toFixed(2)}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Trip Fare</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: '700', color: '#3b82f6' }}>
                {currentRide.distance}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Distance</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: '700', color: '#f59e0b' }}>
                {currentRide.estimatedTime}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>ETA</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setActivePanel('navigation')}
              style={{
                flex: 1,
                padding: '12px',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <Navigation2 size={16} />
              Navigate
            </button>
            <button
              onClick={() => {
                if (confirm('Are you sure you want to cancel this ride?')) {
                  setCurrentRide(null);
                  showNotification('⭕ Ride cancelled', 'warning');
                }
              }}
              style={{
                padding: '12px',
                backgroundColor: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* No Requests Message */}
      {showRequests && rideRequests.length === 0 && !currentRide && isOnline && (
        <div style={{
          position: 'absolute',
          bottom: '20px',
          left: '16px',
          right: '16px',
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '20px',
          textAlign: 'center',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>🔍</div>
          <h3 style={{ fontSize: '18px', fontWeight: '600', margin: '0 0 8px 0', color: '#1f2937' }}>
            Looking for rides...
          </h3>
          <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
            Stay in a busy area to receive more ride requests
          </p>
        </div>
      )}

      {/* Offline Mode */}
      {!isOnline && (
        <div style={{
          position: 'absolute',
          bottom: '20px',
          left: '16px',
          right: '16px',
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '20px',
          textAlign: 'center',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          border: '3px solid #6b7280'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>😴</div>
          <h3 style={{ fontSize: '18px', fontWeight: '600', margin: '0 0 8px 0', color: '#1f2937' }}>
            You're Offline
          </h3>
          <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '16px' }}>
            Go online to start receiving ride requests
          </p>
          <button
            onClick={toggleOnlineStatus}
            style={{
              padding: '12px 24px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            🟢 Go Online
          </button>
        </div>
      )}

      {/* Side Panels */}
      {/* Earnings Panel */}
      {activePanel === 'earnings' && (
        <div style={{
          position: 'fixed',
          top: '0',
          left: '0',
          right: '0',
          bottom: '0',
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '24px',
            margin: '20px',
            maxHeight: '80vh',
            overflowY: 'auto',
            minWidth: '350px'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h3 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>💰 Earnings</h3>
              <button
                onClick={() => setActivePanel('none')}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                ×
              </button>
            </div>

            {/* Today's Earnings */}
            <div style={{
              padding: '20px',
              backgroundColor: '#f0fdf4',
              borderRadius: '12px',
              marginBottom: '20px',
              border: '1px solid #bbf7d0'
            }}>
              <h4 style={{ fontSize: '18px', fontWeight: '600', margin: '0 0 12px 0', color: '#10b981' }}>
                Today's Summary
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#1f2937' }}>
                    ${driverStats.todayEarnings.toFixed(2)}
                  </div>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>Total Earned</div>
                </div>
                <div>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#1f2937' }}>
                    {driverStats.todayTrips}
                  </div>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>Trips Completed</div>
                </div>
                <div>
                  <div style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937' }}>
                    {driverStats.onlineTime}
                  </div>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>Online Time</div>
                </div>
                <div>
                  <div style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937' }}>
                    ${(driverStats.todayEarnings / Math.max(1, driverStats.todayTrips)).toFixed(2)}
                  </div>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>Avg per Trip</div>
                </div>
              </div>
            </div>

            {/* Performance Metrics */}
            <div style={{
              padding: '16px',
              backgroundColor: '#f8fafc',
              borderRadius: '12px',
              marginBottom: '20px'
            }}>
              <h4 style={{ fontSize: '16px', fontWeight: '600', margin: '0 0 12px 0' }}>
                Performance
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '14px', color: '#6b7280' }}>Driver Rating</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Star size={16} fill="#fbbf24" color="#fbbf24" />
                    <span style={{ fontWeight: '600' }}>{driverStats.rating}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '14px', color: '#6b7280' }}>Acceptance Rate</span>
                  <span style={{ fontWeight: '600', color: '#10b981' }}>{driverStats.acceptanceRate}%</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '14px', color: '#6b7280' }}>Completion Rate</span>
                  <span style={{ fontWeight: '600', color: '#10b981' }}>{driverStats.completionRate}%</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button style={{
                padding: '12px',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}>
                📊 View Detailed Earnings
              </button>
              <button style={{
                padding: '12px',
                backgroundColor: '#f3f4f6',
                color: '#6b7280',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}>
                💳 Instant Payout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Panel */}
      {activePanel === 'settings' && (
        <div style={{
          position: 'fixed',
          top: '0',
          left: '0',
          right: '0',
          bottom: '0',
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '24px',
            margin: '20px',
            maxHeight: '80vh',
            overflowY: 'auto',
            minWidth: '350px'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h3 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>⚙️ Settings</h3>
              <button
                onClick={() => setActivePanel('none')}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                ×
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button
                onClick={() => setActivePanel('profile')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '16px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  width: '100%'
                }}
              >
                <User size={20} color="#3b82f6" />
                Driver Profile
              </button>

              <button
                onClick={() => setActivePanel('earnings')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '16px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  width: '100%'
                }}
              >
                <DollarSign size={20} color="#10b981" />
                Earnings & Payouts
              </button>

              <button style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '16px',
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                width: '100%'
              }}>
                <Calendar size={20} color="#f59e0b" />
                Trip History
              </button>

              <button style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '16px',
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                width: '100%'
              }}>
                <Volume2 size={20} color="#8b5cf6" />
                Audio Preferences
              </button>

              <button style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '16px',
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                width: '100%',
                color: '#dc2626'
              }}>
                <Power size={20} />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Profile Panel */}
      {activePanel === 'profile' && (
        <div style={{
          position: 'fixed',
          top: '0',
          left: '0',
          right: '0',
          bottom: '0',
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '24px',
            margin: '20px',
            maxHeight: '80vh',
            overflowY: 'auto',
            minWidth: '350px'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h3 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>👨‍💼 Driver Profile</h3>
              <button
                onClick={() => setActivePanel('none')}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                ×
              </button>
            </div>

            {/* Profile Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              marginBottom: '24px',
              padding: '16px',
              backgroundColor: '#f0fdf4',
              borderRadius: '12px'
            }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                backgroundColor: '#10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '24px',
                fontWeight: '600'
              }}>
                DD
              </div>
              <div>
                <div style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937' }}>
                  Demo Driver
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                  <Star size={16} fill="#fbbf24" color="#fbbf24" />
                  <span style={{ fontSize: '16px', fontWeight: '600' }}>{driverStats.rating}</span>
                  <span style={{ fontSize: '14px', color: '#6b7280' }}>• Gold Status</span>
                </div>
                <div style={{ fontSize: '14px', color: '#6b7280' }}>
                  Driver since Jan 2023
                </div>
              </div>
            </div>

            {/* Performance Stats */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '12px',
              marginBottom: '20px'
            }}>
              <div style={{
                padding: '16px',
                backgroundColor: '#eff6ff',
                borderRadius: '8px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#3b82f6' }}>
                  {driverStats.acceptanceRate}%
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Acceptance Rate</div>
              </div>
              <div style={{
                padding: '16px',
                backgroundColor: '#f0fdf4',
                borderRadius: '8px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#10b981' }}>
                  {driverStats.completionRate}%
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Completion Rate</div>
              </div>
              <div style={{
                padding: '16px',
                backgroundColor: '#fef3c7',
                borderRadius: '8px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#f59e0b' }}>
                  847
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Total Trips</div>
              </div>
              <div style={{
                padding: '16px',
                backgroundColor: '#fdf2f8',
                borderRadius: '8px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#ec4899' }}>
                  $8,240
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Total Earned</div>
              </div>
            </div>

            {/* Vehicle Info */}
            <div style={{
              padding: '16px',
              backgroundColor: '#f8fafc',
              borderRadius: '12px',
              marginBottom: '20px'
            }}>
              <h4 style={{ fontSize: '16px', fontWeight: '600', margin: '0 0 12px 0' }}>
                🚗 Vehicle Information
              </h4>
              <div style={{ fontSize: '14px', color: '#6b7280', lineHeight: '1.6' }}>
                <div><strong>Make & Model:</strong> Toyota Camry</div>
                <div><strong>License Plate:</strong> ABC-1234</div>
                <div><strong>Color:</strong> Silver</div>
                <div><strong>Year:</strong> 2022</div>
              </div>
            </div>

            <button
              onClick={() => setActivePanel('settings')}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              ← Back to Settings
            </button>
          </div>
        </div>
      )}

      <style>
        {`
          @keyframes slideUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes slideDown {
            from { opacity: 0; transform: translateY(-20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.8; }
          }
        `}
      </style>
    </div>
  );
}
