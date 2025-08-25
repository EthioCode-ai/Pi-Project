
import React, { useState, useEffect, useRef } from 'react';

declare global {
  interface Window {
    google: any;
  }
}

export default function DriverApp() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [currentLocation, setCurrentLocation] = useState<any>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [earnings, setEarnings] = useState({ today: 0, thisWeek: 0 });
  const [currentRide, setCurrentRide] = useState<any>(null);
  const [rideRequests, setRideRequests] = useState<any[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    initializeMap();
    requestLocation();
    loadEarnings();
    if (isOnline) {
      startReceivingRideRequests();
    }
  }, [isOnline]);

  const initializeMap = () => {
    if (!window.google || !mapRef.current) return;

    const mapOptions = {
      zoom: 15,
      center: { lat: 40.7128, lng: -74.0060 },
      styles: [
        {
          featureType: 'poi',
          elementType: 'labels',
          stylers: [{ visibility: 'off' }]
        }
      ],
      disableDefaultUI: true,
      zoomControl: false,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false
    };

    const newMap = new window.google.maps.Map(mapRef.current, mapOptions);
    setMap(newMap);
  };

  const requestLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCurrentLocation(location);
          
          if (map) {
            map.setCenter(location);
            addCurrentLocationMarker(location);
          }
        },
        (error) => {
          console.error('Error getting location:', error);
          const defaultLocation = { lat: 40.7128, lng: -74.0060 };
          setCurrentLocation(defaultLocation);
          if (map) {
            map.setCenter(defaultLocation);
            addCurrentLocationMarker(defaultLocation);
          }
        }
      );
    }
  };

  const addCurrentLocationMarker = (location: any) => {
    if (!map || !window.google) return;

    new window.google.maps.Marker({
      position: location,
      map: map,
      title: 'Your Location',
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 12,
        fillColor: isOnline ? '#10b981' : '#6b7280',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 3
      }
    });
  };

  const loadEarnings = () => {
    setEarnings({
      today: 0,
      thisWeek: 0
    });
  };

  const startReceivingRideRequests = () => {
    // Simulate ride requests
    setTimeout(() => {
      if (isOnline && rideRequests.length === 0) {
        const newRequest = {
          id: Date.now(),
          pickup: '123 Main St',
          destination: '456 Oak Ave',
          distance: '2.3 miles',
          estimatedEarnings: 8.50,
          passengerName: 'Sarah Johnson',
          rating: 4.8
        };
        setRideRequests([newRequest]);
      }
    }, 5000);
  };

  const acceptRide = (request: any) => {
    setCurrentRide({
      ...request,
      status: 'accepted',
      step: 'driving_to_pickup'
    });
    setRideRequests([]);
    
    // Simulate ride progression
    setTimeout(() => {
      setCurrentRide((prev: any) => ({ ...prev, step: 'arrived_at_pickup' }));
    }, 8000);
  };

  const declineRide = (requestId: number) => {
    setRideRequests(prev => prev.filter(req => req.id !== requestId));
  };

  const completeRide = () => {
    if (currentRide) {
      setEarnings(prev => ({
        today: prev.today + currentRide.estimatedEarnings,
        thisWeek: prev.thisWeek + currentRide.estimatedEarnings
      }));
    }
    setCurrentRide(null);
    if (isOnline) {
      startReceivingRideRequests();
    }
  };

  const toggleOnlineStatus = () => {
    setIsOnline(!isOnline);
    if (currentLocation && map) {
      addCurrentLocationMarker(currentLocation);
    }
  };

  return (
    <div style={{
      maxWidth: '375px',
      margin: '0 auto',
      background: 'white',
      minHeight: '100vh',
      position: 'relative',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      boxShadow: '0 0 20px rgba(0,0,0,0.1)'
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #10b981, #059669)',
        color: 'white',
        padding: '20px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <h1 style={{ fontSize: '20px', fontWeight: '600', margin: 0 }}>Driver App</h1>
        <button 
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            padding: '8px',
            fontSize: '18px'
          }}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Side Menu */}
      {menuOpen && (
        <div style={{
          position: 'absolute',
          top: '64px',
          right: 0,
          background: 'white',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          borderRadius: '8px',
          margin: '16px',
          padding: '16px',
          zIndex: 1000,
          minWidth: '200px'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px', cursor: 'pointer' }}>
              <span>👤</span>
              <span>Profile</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px', cursor: 'pointer' }}>
              <span>💰</span>
              <span>Earnings</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px', cursor: 'pointer' }}>
              <span>🚗</span>
              <span>Vehicle</span>
            </div>
          </div>
        </div>
      )}

      {/* Online Status */}
      <div style={{
        margin: '16px',
        padding: '16px',
        background: isOnline ? '#dcfce7' : '#f1f5f9',
        border: `1px solid ${isOnline ? '#16a34a' : '#e2e8f0'}`,
        borderRadius: '12px',
        textAlign: 'center'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          marginBottom: '12px'
        }}>
          <div style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            background: isOnline ? '#16a34a' : '#6b7280'
          }} />
          <span style={{
            fontSize: '16px',
            fontWeight: '600',
            color: isOnline ? '#166534' : '#374151'
          }}>
            {isOnline ? 'Online' : 'Offline'}
          </span>
        </div>
        <button
          onClick={toggleOnlineStatus}
          style={{
            background: isOnline ? '#ef4444' : '#10b981',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            padding: '12px 24px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          {isOnline ? 'Go Offline' : 'Go Online'}
        </button>
      </div>

      {/* Earnings */}
      <div style={{
        margin: '16px',
        padding: '16px',
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '12px'
      }}>
        <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#374151' }}>
          Earnings
        </h3>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Today</div>
            <div style={{ fontSize: '20px', fontWeight: '700', color: '#10b981' }}>
              ${earnings.today.toFixed(2)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>This Week</div>
            <div style={{ fontSize: '20px', fontWeight: '700', color: '#10b981' }}>
              ${earnings.thisWeek.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Map Area */}
      <div 
        ref={mapRef}
        style={{
          height: '250px',
          margin: '16px',
          borderRadius: '12px',
          background: '#e0f2fe'
        }}
      />

      {/* Ride Requests */}
      {rideRequests.length > 0 && (
        <div style={{
          position: 'fixed',
          bottom: '0',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '375px',
          maxWidth: '100%',
          background: '#fef3c7',
          border: '1px solid #fbbf24',
          borderRadius: '12px 12px 0 0',
          padding: '20px',
          zIndex: 1000
        }}>
          {rideRequests.map(request => (
            <div key={request.id}>
              <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px', color: '#92400e' }}>
                New Ride Request
              </h3>
              
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '14px', fontWeight: '500' }}>Pickup:</span>
                  <span style={{ fontSize: '14px' }}>{request.pickup}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '14px', fontWeight: '500' }}>Destination:</span>
                  <span style={{ fontSize: '14px' }}>{request.destination}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '14px', fontWeight: '500' }}>Distance:</span>
                  <span style={{ fontSize: '14px' }}>{request.distance}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ fontSize: '14px', fontWeight: '500' }}>Estimated earnings:</span>
                  <span style={{ fontSize: '14px', fontWeight: '600', color: '#10b981' }}>
                    ${request.estimatedEarnings.toFixed(2)}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={() => acceptRide(request)}
                  style={{
                    flex: 1,
                    background: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '12px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Accept
                </button>
                <button
                  onClick={() => declineRide(request.id)}
                  style={{
                    flex: 1,
                    background: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '12px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Current Ride */}
      {currentRide && (
        <div style={{
          position: 'fixed',
          bottom: '0',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '375px',
          maxWidth: '100%',
          background: '#dcfce7',
          border: '1px solid #16a34a',
          borderRadius: '12px 12px 0 0',
          padding: '20px',
          zIndex: 1000
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px', color: '#166534' }}>
            Current Ride
          </h3>
          
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '14px', fontWeight: '500' }}>Passenger:</span>
              <span style={{ fontSize: '14px' }}>{currentRide.passengerName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '14px', fontWeight: '500' }}>Rating:</span>
              <span style={{ fontSize: '14px' }}>⭐ {currentRide.rating}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '14px', fontWeight: '500' }}>Status:</span>
              <span style={{ fontSize: '14px', fontWeight: '600' }}>
                {currentRide.step === 'driving_to_pickup' && 'Driving to pickup'}
                {currentRide.step === 'arrived_at_pickup' && 'Arrived at pickup'}
                {currentRide.step === 'in_progress' && 'Trip in progress'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
            <button style={{
              flex: 1,
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '12px',
              fontSize: '14px',
              cursor: 'pointer'
            }}>
              📞 Call
            </button>
            <button style={{
              flex: 1,
              background: '#8b5cf6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '12px',
              fontSize: '14px',
              cursor: 'pointer'
            }}>
              💬 Message
            </button>
          </div>

          {currentRide.step === 'arrived_at_pickup' && (
            <button
              onClick={() => setCurrentRide(prev => ({ ...prev, step: 'in_progress' }))}
              style={{
                width: '100%',
                background: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '12px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                marginBottom: '8px'
              }}
            >
              Start Trip
            </button>
          )}

          {currentRide.step === 'in_progress' && (
            <button
              onClick={completeRide}
              style={{
                width: '100%',
                background: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '12px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                marginBottom: '8px'
              }}
            >
              Complete Trip
            </button>
          )}
        </div>
      )}

      {/* Driver Status when offline */}
      {!isOnline && !currentRide && rideRequests.length === 0 && (
        <div style={{
          padding: '16px',
          textAlign: 'center',
          color: '#64748b'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🚗</div>
          <p>You're offline. Go online to start receiving ride requests.</p>
        </div>
      )}
    </div>
  );
}
