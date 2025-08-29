import React, { useState, useEffect, useRef } from 'react';
import './DriverApp.css'; // Assuming you have a CSS file for styling

function DriverApp() {
  // State variables
  const [driverLocation, setDriverLocation] = useState({ lat: 40.7831, lng: -73.9712 });
  const [isOnline, setIsOnline] = useState(false);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [batteryLevel, setBatteryLevel] = useState(85);
  const [earnings, setEarnings] = useState({ today: 0, week: 0 });
  const [rideRequest, setRideRequest] = useState(null);
  const [currentRide, setCurrentRide] = useState(null);
  const [queuePosition, setQueuePosition] = useState(null);
  const [map, setMap] = useState(null);
  const [riderMarker, setRiderMarker] = useState(null);
  const mapRef = useRef(null);
  const audioRef = useRef(null);

  // Function to toggle online/offline status
  const toggleOnlineStatus = () => {
    setIsOnline(!isOnline);
    // In a real app, this would communicate with a backend service
    console.log(`Driver is now ${isOnline ? 'offline' : 'online'}`);
  };

  // Function to simulate driver moving
  const simulateDriverMovement = () => {
    if (!isOnline) return;

    // Simulate speed change
    const newSpeed = Math.floor(Math.random() * 40);
    setCurrentSpeed(newSpeed);

    // Simulate location change (small random movement)
    const latDelta = (Math.random() - 0.5) * 0.001;
    const lngDelta = (Math.random() - 0.5) * 0.001;
    setDriverLocation(prev => ({
      lat: prev.lat + latDelta,
      lng: prev.lng + lngDelta,
    }));

    // Simulate battery drain
    setBatteryLevel(prev => Math.max(0, prev - 1));

    // Simulate earnings (e.g., add small amount if speed > 0)
    if (newSpeed > 0) {
      setEarnings(prev => ({ ...prev, today: prev.today + 0.05 }));
    }
  };

  // Play chime sound for ride requests
  const playChime = () => {
    if (audioRef.current) {
      audioRef.current.play().catch(e => console.log('Audio play failed:', e));
    }
  };

  // Add rider marker to map
  const addRiderMarker = (location, riderName) => {
    if (!map || !window.google) return;

    // Remove existing rider marker
    if (riderMarker) {
      riderMarker.setMap(null);
    }

    // Create custom rider marker
    const marker = new window.google.maps.Marker({
      position: location,
      map: map,
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        fillColor: '#3b82f6',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 2,
        scale: 8
      },
      title: riderName
    });

    // Add info window with rider name
    const infoWindow = new window.google.maps.InfoWindow({
      content: `
        <div style="padding: 8px; text-align: center;">
          <div style="font-weight: 600; color: #1e293b; margin-bottom: 4px;">👤 ${riderName}</div>
          <div style="font-size: 12px; color: #64748b;">Pickup Location</div>
        </div>
      `
    });

    marker.addListener('click', () => {
      infoWindow.open(map, marker);
    });

    setRiderMarker(marker);
  };

  // Initialize Google Maps with enhanced styling
  useEffect(() => {
    console.log('🗺️ DriverApp Google Maps auto-refresh PAUSED for performance');
    // Google Maps initialization paused to improve system performance
    // Uncomment below to re-enable maps when needed
    /*
    const initializeMap = () => {
      if (mapRef.current && window.google && !map) {
        console.log('🗺️ Initializing Google Maps...');
        const googleMap = new window.google.maps.Map(mapRef.current, {
          center: driverLocation,
          zoom: 14,
          disableDefaultUI: true, // Disable default UI elements
          styles: [ // Custom map styling
            {
              featureType: 'road',
              elementType: 'geometry',
              stylers: [{ color: '#f0f0f0' }]
            },
            {
              featureType: 'landscape',
              elementType: 'geometry',
              stylers: [{ color: '#e0e0e0' }]
            },
            {
              featureType: 'poi',
              elementType: 'labels',
              stylers: [{ visibility: 'off' }]
            },
            {
              featureType: 'transit',
              elementType: 'all',
              stylers: [{ visibility: 'off' }]
            }
          ]
        });
        setMap(googleMap);
        console.log('🗺️ Google Maps initialized.');
      }
    };
    initializeMap();
    */
  }, [driverLocation, map]); // Re-initialize if driverLocation changes

  // Effect for simulating driver movement and ride requests
  useEffect(() => {
    const movementInterval = setInterval(simulateDriverMovement, 5000); // Update every 5 seconds

    // Simulate incoming ride requests
    const interval = setInterval(() => {
      if (isOnline && !rideRequest && !currentRide && Math.random() > 0.7) {
        console.log('📱 New ride request received!');

        const newRequest = {
          id: Date.now(),
          riderName: ['Sarah Johnson', 'Mike Chen', 'Emma Wilson', 'David Rodriguez'][Math.floor(Math.random() * 4)],
          pickup: 'Central Park West',
          destination: 'Times Square',
          distance: '2.1 mi',
          estimatedEarnings: '$12.50',
          rating: 4.8,
          timestamp: new Date().toLocaleTimeString(),
          riderLocation: {
            lat: driverLocation.lat + (Math.random() - 0.5) * 0.01,
            lng: driverLocation.lng + (Math.random() - 0.5) * 0.01
          }
        };

        setRideRequest(newRequest);
        playChime();

        // Add rider marker to map
        if (newRequest.riderLocation) {
          addRiderMarker(newRequest.riderLocation, newRequest.riderName);
        }
      }
    }, 15000);

    return () => {
      clearInterval(movementInterval);
      clearInterval(interval);
    };
  }, [isOnline, rideRequest, currentRide, driverLocation]); // Dependencies for effects

  // Effect to handle accepting/rejecting ride requests
  useEffect(() => {
    if (rideRequest) {
      // In a real app, this would trigger UI for accepting/rejecting
      console.log(`ℹ️ Ride request from ${rideRequest.riderName} for ${rideRequest.pickup}`);

      // Simulate accepting the ride after a short delay
      const acceptTimeout = setTimeout(() => {
        console.log(`✅ Accepted ride request from ${rideRequest.riderName}`);
        setCurrentRide({
          ...rideRequest,
          status: 'en_route_to_pickup'
        });
        setRideRequest(null); // Clear the pending request
        if (riderMarker) {
          riderMarker.setMap(null); // Remove rider marker once ride is accepted
          setRiderMarker(null);
        }
      }, 10000); // Auto-accept after 10 seconds for simulation

      return () => clearTimeout(acceptTimeout);
    }
  }, [rideRequest]);

  // Effect to handle current ride status updates (simulated)
  useEffect(() => {
    if (currentRide) {
      // Simulate ride progress
      const rideProgressInterval = setInterval(() => {
        console.log(` RIDE PROGRESS: ${currentRide.riderName} - ${currentRide.status}`);
        // In a real app, this would update based on driver/rider location and backend status
        setCurrentRide(prevRide => {
          if (!prevRide) return null;
          // Example: Simulate arriving at pickup
          if (prevRide.status === 'en_route_to_pickup' && Math.random() > 0.5) {
            return { ...prevRide, status: 'arrived_at_pickup' };
          }
          // Example: Simulate starting the ride
          if (prevRide.status === 'arrived_at_pickup' && Math.random() > 0.5) {
            return { ...prevRide, status: 'on_ride' };
          }
          // Example: Simulate completing the ride
          if (prevRide.status === 'on_ride' && Math.random() > 0.5) {
            setEarnings(prev => ({ ...prev, today: prev.today + 12.50 })); // Add earnings for completed ride
            console.log(` 🎉 Ride completed with ${prevRide.riderName}!`);
            return null; // End the current ride
          }
          return prevRide;
        });
      }, 20000); // Update ride status every 20 seconds

      return () => clearInterval(rideProgressInterval);
    } else {
      // Clear rider marker if there's no current ride
      if (riderMarker) {
        riderMarker.setMap(null);
        setRiderMarker(null);
      }
    }
  }, [currentRide]);


  return (
    <div className="driver-app-container">
      {/* Map Placeholder */}
      <div ref={mapRef} className="map-container">
        {/* Map will be rendered here by Google Maps API */}
      </div>

      {/* Status Bar */}
      <div className="status-bar">
        <span className="status-icon">●</span>
        <span className="status-text">{isOnline ? 'Online' : 'Offline'}</span>
        <span className="status-icon">🚀</span>
        <span className="status-text">{currentSpeed} km/h</span>
        <span className="status-icon">🔋</span>
        <span className="status-text">{batteryLevel}%</span>
        <span className="status-icon">💰</span>
        <span className="status-text">Today: ${earnings.today.toFixed(2)}</span>
        <span className="status-icon">🗓️</span>
        <span className="status-text">Week: ${earnings.week.toFixed(2)}</span>
      </div>

      {/* Driver Controls */}
      <div className="controls-container">
        <button onClick={toggleOnlineStatus} className={`toggle-button ${isOnline ? 'online' : 'offline'}`}>
          {isOnline ? 'Go Offline' : 'Go Online'}
        </button>
        {queuePosition !== null && <div className="queue-info">Queue Position: {queuePosition}</div>}
      </div>

      {/* Ride Request Notification */}
      {rideRequest && (
        <div className="ride-request-notification">
          <h3>New Ride Request!</h3>
          <p><strong>Rider:</strong> {rideRequest.riderName}</p>
          <p><strong>Pickup:</strong> {rideRequest.pickup}</p>
          <p><strong>Distance:</strong> {rideRequest.distance}</p>
          <p><strong>Est. Earnings:</strong> {rideRequest.estimatedEarnings}</p>
          <p><strong>Rating:</strong> {rideRequest.rating} ⭐</p>
          <p><strong>Time:</strong> {rideRequest.timestamp}</p>
          {/* Buttons for accepting/rejecting would go here */}
        </div>
      )}

      {/* Current Ride Info */}
      {currentRide && (
        <div className="current-ride-info">
          <h3>Current Ride</h3>
          <p><strong>Rider:</strong> {currentRide.riderName}</p>
          <p><strong>Pickup:</strong> {currentRide.pickup}</p>
          <p><strong>Destination:</strong> {currentRide.destination}</p>
          <p><strong>Status:</strong> {currentRide.status.replace('_', ' ').replace('en_route_to_pickup', 'En route to pickup')}</p>
        </div>
      )}

      {/* Audio element for chime sound */}
      <audio ref={audioRef} src="/path/to/chime.mp3" preload="auto"></audio>

    </div>
  );
}

export default DriverApp;