
import React, { useState, useEffect, useRef } from 'react';

declare global {
  interface Window {
    google: any;
    initDriverMap: () => void;
  }
}

const DriverApp: React.FC = () => {
  // State variables
  const [driverLocation, setDriverLocation] = useState({ lat: 40.7831, lng: -73.9712 });
  const [isOnline, setIsOnline] = useState(false);
  const [hasActiveRide, setHasActiveRide] = useState(false);
  const [currentRide, setCurrentRide] = useState<any>(null);
  const [rideRequest, setRideRequest] = useState<any>(null);
  const [inQueue, setInQueue] = useState(false);
  const [queuePosition, setQueuePosition] = useState(0);
  const [mapLoaded, setMapLoaded] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const driverMapRef = useRef<any>(null);

  // Initialize Google Maps
  useEffect(() => {
    const initGoogleMaps = () => {
      if (window.google && window.google.maps) {
        console.log('🗺️ Driver Google Maps initializing');
        initDriverMap();
      } else {
        // Load Google Maps API
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyBOti4mM-6x9WDnZIjIeyEU21OpxXqWBgw&libraries=places&callback=initDriverMap`;
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
    };

    const initDriverMap = () => {
      if (!mapRef.current || !window.google) return;

      try {
        console.log('Driver Google Maps API loaded');
        
        const map = new window.google.maps.Map(mapRef.current, {
          center: driverLocation,
          zoom: 15,
          styles: [
            {
              featureType: 'all',
              elementType: 'geometry.fill',
              stylers: [{ saturation: -40 }, { lightness: 20 }]
            }
          ],
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false
        });

        driverMapRef.current = map;

        // Add driver marker
        new window.google.maps.Marker({
          position: driverLocation,
          map: map,
          title: 'Your Location',
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
                <circle cx="20" cy="20" r="18" fill="#3b82f6" stroke="white" stroke-width="4"/>
                <text x="20" y="26" text-anchor="middle" fill="white" font-size="16">🚗</text>
              </svg>
            `),
            scaledSize: new window.google.maps.Size(40, 40)
          }
        });

        // Add rider marker if there's an active ride
        if (currentRide) {
          new window.google.maps.Marker({
            position: { lat: 40.7831 + 0.01, lng: -73.9712 + 0.01 },
            map: map,
            title: currentRide.riderName,
            icon: {
              url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                <svg width="30" height="30" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="15" cy="15" r="13" fill="#10b981" stroke="white" stroke-width="3"/>
                  <text x="15" y="20" text-anchor="middle" fill="white" font-size="12">👤</text>
                </svg>
              `),
              scaledSize: new window.google.maps.Size(30, 30)
            }
          });
        }

        setMapLoaded(true);
        console.log('Driver map initialized');
      } catch (error) {
        console.error('Driver map initialization error:', error);
      }
    };

    // Make initDriverMap globally available
    window.initDriverMap = initDriverMap;

    initGoogleMaps();

    return () => {
      if (window.initDriverMap) {
        delete window.initDriverMap;
      }
    };
  }, [driverLocation, currentRide]);

  // Mock ride request for demo
  useEffect(() => {
    if (isOnline && !hasActiveRide && !rideRequest) {
      const timer = setTimeout(() => {
        setRideRequest({
          id: 'ride_' + Date.now(),
          pickup: '123 Main St, Bentonville, AR',
          destination: '456 Oak Ave, Rogers, AR',
          fare: '$18.50',
          riderName: 'Sarah M.',
          estimatedArrival: '5 min'
        });
        
        // Play chime sound
        if (audioRef.current) {
          audioRef.current.play().catch(console.error);
        }
      }, 8000);

      return () => clearTimeout(timer);
    }
  }, [isOnline, hasActiveRide, rideRequest]);

  const toggleOnlineStatus = () => {
    setIsOnline(!isOnline);
    if (isOnline) {
      setRideRequest(null);
      setCurrentRide(null);
      setHasActiveRide(false);
    }
  };

  const acceptRide = () => {
    setCurrentRide(rideRequest);
    setRideRequest(null);
    setHasActiveRide(true);
  };

  const declineRide = () => {
    setRideRequest(null);
  };

  const completeRide = () => {
    setCurrentRide(null);
    setHasActiveRide(false);
  };

  return (
    <div style={{
      position: 'relative',
      height: '100vh',
      background: '#f8fafc',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        position: 'relative',
        zIndex: 10
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ fontSize: '32px', fontWeight: '700' }}>π</div>
          <div>
            <h1 style={{ margin: 0, fontSize: '20px', fontWeight: '700' }}>Driver App</h1>
            <p style={{ margin: 0, fontSize: '14px', opacity: 0.9 }}>
              {isOnline ? 'You\'re online and available' : 'You\'re offline'}
            </p>
          </div>
        </div>
        
        {/* Status indicator */}
        <div style={{
          background: isOnline ? '#10b981' : '#ef4444',
          color: 'white',
          padding: '8px 16px',
          borderRadius: '20px',
          fontSize: '14px',
          fontWeight: '600',
          boxShadow: '0 2px 10px rgba(0,0,0,0.2)'
        }}>
          {isOnline ? '🟢 ONLINE' : '🔴 OFFLINE'}
        </div>
      </div>

      {/* Google Maps Container */}
      <div 
        ref={mapRef}
        style={{
          width: '100%',
          height: '60vh',
          background: mapLoaded ? 'transparent' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          display: mapLoaded ? 'block' : 'flex',
          alignItems: mapLoaded ? 'unset' : 'center',
          justifyContent: mapLoaded ? 'unset' : 'center',
          color: 'white',
          fontSize: '18px',
          fontWeight: '600',
          position: 'relative'
        }}
      >
        {!mapLoaded && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>📍</div>
            <div>Interactive Google Maps Loading...</div>
            <div style={{ fontSize: '14px', opacity: 0.8, marginTop: '4px' }}>
              Current Location: {driverLocation.lat.toFixed(4)}, {driverLocation.lng.toFixed(4)}
            </div>
          </div>
        )}

        {/* Driver status indicator */}
        <div style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          background: 'rgba(0,0,0,0.3)',
          color: 'white',
          padding: '8px 12px',
          borderRadius: '20px',
          fontSize: '12px',
          fontWeight: '600',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          zIndex: 5
        }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: isOnline ? '#10b981' : '#ef4444'
          }}></div>
          {isOnline ? 'ONLINE' : 'OFFLINE'}
        </div>
      </div>

      {/* Status Bar */}
      <div style={{
        background: 'white',
        padding: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        fontSize: '14px',
        color: '#374151',
        flexWrap: 'wrap'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '16px' }}>⚡</span>
          <span style={{ fontWeight: '600' }}>Status: {isOnline ? 'Available' : 'Offline'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '16px' }}>🚗</span>
          <span style={{ fontWeight: '600' }}>
            {hasActiveRide ? 'In Ride' : inQueue ? `Queue Position: ${queuePosition}` : 'Waiting for requests'}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '16px' }}>💰</span>
          <span style={{ fontWeight: '600' }}>Today: $142.50</span>
        </div>
      </div>

      {/* Controls Container */}
      <div style={{
        padding: '20px',
        background: 'white',
        margin: '16px',
        borderRadius: '12px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
      }}>
        <button
          onClick={toggleOnlineStatus}
          style={{
            width: '100%',
            padding: '16px',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: '700',
            cursor: 'pointer',
            transition: 'all 0.2s',
            background: isOnline ? '#ef4444' : '#10b981',
            color: 'white'
          }}
        >
          {isOnline ? 'Go Offline' : 'Go Online'}
        </button>

        {inQueue && (
          <div style={{
            marginTop: '12px',
            padding: '12px',
            background: '#f3f4f6',
            borderRadius: '8px',
            textAlign: 'center',
            fontWeight: '600',
            color: '#374151'
          }}>
            Position {queuePosition} in airport queue
          </div>
        )}
      </div>

      {/* Ride Request Notification with Chime */}
      {rideRequest && (
        <div style={{
          position: 'fixed',
          top: '100px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
          zIndex: 1000,
          maxWidth: '350px',
          borderLeft: '4px solid #10b981',
          animation: 'slideDown 0.3s ease-out'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <div style={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              background: '#3b82f6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '12px'
            }}>
              👤
            </div>
            <h3 style={{ color: '#10b981', fontSize: '18px', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              🔔 New Ride Request - {rideRequest.riderName}
            </h3>
          </div>
          <p style={{ margin: '8px 0', color: '#374151', fontSize: '14px' }}>
            <strong>Pickup:</strong> {rideRequest.pickup}
          </p>
          <p style={{ margin: '8px 0', color: '#374151', fontSize: '14px' }}>
            <strong>Destination:</strong> {rideRequest.destination}
          </p>
          <p style={{ margin: '8px 0', color: '#374151', fontSize: '14px' }}>
            <strong>Fare:</strong> {rideRequest.fare}
          </p>
          <p style={{ margin: '8px 0', color: '#374151', fontSize: '14px' }}>
            <strong>Arrival:</strong> {rideRequest.estimatedArrival}
          </p>
          <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
            <button
              onClick={acceptRide}
              style={{
                flex: 1,
                padding: '12px',
                background: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Accept
            </button>
            <button
              onClick={declineRide}
              style={{
                flex: 1,
                padding: '12px',
                background: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Decline
            </button>
          </div>
        </div>
      )}

      {/* Current Ride Info */}
      {currentRide && (
        <div style={{
          position: 'fixed',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
          zIndex: 1000,
          maxWidth: '350px',
          borderLeft: '4px solid #3b82f6'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <div style={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              background: '#3b82f6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '12px'
            }}>
              👤
            </div>
            <h3 style={{ color: '#3b82f6', fontSize: '18px', margin: 0 }}>
              Current Ride - {currentRide.riderName}
            </h3>
          </div>
          <p style={{ margin: '8px 0', color: '#374151', fontSize: '14px' }}>
            <strong>Pickup:</strong> {currentRide.pickup}
          </p>
          <p style={{ margin: '8px 0', color: '#374151', fontSize: '14px' }}>
            <strong>Destination:</strong> {currentRide.destination}
          </p>
          <p style={{ margin: '8px 0', color: '#374151', fontSize: '14px' }}>
            <strong>Fare:</strong> {currentRide.fare}
          </p>
          <button
            onClick={completeRide}
            style={{
              width: '100%',
              padding: '12px',
              background: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              cursor: 'pointer',
              marginTop: '12px'
            }}
          >
            Complete Ride
          </button>
        </div>
      )}

      {/* Audio element for chime sound */}
      <audio ref={audioRef} preload="auto">
        <source src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFAl6" type="audio/wav" />
      </audio>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateX(-50%) translateY(-20px); }
          to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default DriverApp;
