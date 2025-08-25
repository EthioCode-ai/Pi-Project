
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
    // Add styles dynamically
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
      .driver-app-container {
        max-width: 375px;
        margin: 0 auto;
        background: white;
        min-height: 100vh;
        position: relative;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        box-shadow: 0 0 20px rgba(0,0,0,0.1);
      }
      
      .driver-header {
        background: linear-gradient(135deg, #10b981, #059669);
        color: white;
        padding: 20px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      
      .driver-status-card {
        margin: 16px;
        padding: 20px;
        border-radius: 12px;
        text-align: center;
        transition: all 0.3s ease;
      }
      
      .status-online {
        background: linear-gradient(135deg, #dcfce7, #bbf7d0);
        border: 2px solid #16a34a;
        box-shadow: 0 4px 12px rgba(22, 163, 74, 0.3);
      }
      
      .status-offline {
        background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
        border: 2px solid #64748b;
      }
      
      .status-indicator {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        margin-bottom: 16px;
      }
      
      .status-dot {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        animation: pulse 2s infinite;
      }
      
      .online-dot {
        background: #16a34a;
      }
      
      .offline-dot {
        background: #6b7280;
      }
      
      .toggle-btn {
        padding: 12px 24px;
        border: none;
        border-radius: 25px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
      
      .toggle-online {
        background: linear-gradient(135deg, #ef4444, #dc2626);
        color: white;
      }
      
      .toggle-offline {
        background: linear-gradient(135deg, #10b981, #059669);
        color: white;
      }
      
      .earnings-card {
        margin: 16px;
        padding: 20px;
        background: linear-gradient(135deg, #f8fafc, #f1f5f9);
        border: 1px solid #e2e8f0;
        border-radius: 12px;
      }
      
      .earnings-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
      }
      
      .earning-item {
        text-align: center;
      }
      
      .earning-label {
        font-size: 12px;
        color: #64748b;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-bottom: 4px;
      }
      
      .earning-value {
        font-size: 24px;
        font-weight: 700;
        color: #10b981;
      }
      
      .driver-map-container {
        height: 250px;
        margin: 16px;
        border-radius: 12px;
        background: #e0f2fe;
        overflow: hidden;
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      }
      
      .ride-request-panel {
        position: fixed;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 375px;
        max-width: 100%;
        background: linear-gradient(135deg, #fef3c7, #fde68a);
        border: 2px solid #f59e0b;
        border-radius: 12px 12px 0 0;
        padding: 20px;
        box-shadow: 0 -4px 20px rgba(0,0,0,0.2);
        animation: slideUpBounce 0.5s ease-out;
      }
      
      .current-ride-panel {
        position: fixed;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 375px;
        max-width: 100%;
        background: linear-gradient(135deg, #dcfce7, #bbf7d0);
        border: 2px solid #16a34a;
        border-radius: 12px 12px 0 0;
        padding: 20px;
        box-shadow: 0 -4px 20px rgba(0,0,0,0.2);
      }
      
      .request-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 16px;
      }
      
      .request-icon {
        font-size: 24px;
        animation: bounce 2s infinite;
      }
      
      .request-details {
        background: white;
        padding: 16px;
        border-radius: 10px;
        margin-bottom: 16px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      }
      
      .detail-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 8px;
      }
      
      .detail-label {
        font-size: 14px;
        font-weight: 500;
        color: #374151;
      }
      
      .detail-value {
        font-size: 14px;
        color: #1f2937;
      }
      
      .earnings-highlight {
        font-weight: 600;
        color: #10b981;
      }
      
      .request-actions {
        display: flex;
        gap: 12px;
      }
      
      .action-btn {
        flex: 1;
        padding: 14px;
        border: none;
        border-radius: 10px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
      
      .accept-btn {
        background: linear-gradient(135deg, #10b981, #059669);
        color: white;
      }
      
      .decline-btn {
        background: linear-gradient(135deg, #ef4444, #dc2626);
        color: white;
      }
      
      .action-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      }
      
      .passenger-info {
        display: flex;
        align-items: center;
        gap: 12px;
        background: white;
        padding: 12px;
        border-radius: 10px;
        margin-bottom: 16px;
      }
      
      .passenger-avatar {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background: linear-gradient(135deg, #3b82f6, #1d4ed8);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 18px;
        font-weight: bold;
      }
      
      .trip-actions {
        display: flex;
        gap: 12px;
        margin-bottom: 12px;
      }
      
      .communication-btn {
        flex: 1;
        padding: 12px;
        border: none;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;
        transition: transform 0.2s ease;
      }
      
      .call-btn {
        background: #3b82f6;
        color: white;
      }
      
      .message-btn {
        background: #8b5cf6;
        color: white;
      }
      
      .trip-btn {
        width: 100%;
        padding: 14px;
        border: none;
        border-radius: 10px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        margin-bottom: 8px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        transition: all 0.3s ease;
      }
      
      .start-trip-btn {
        background: linear-gradient(135deg, #10b981, #059669);
        color: white;
      }
      
      .complete-trip-btn {
        background: linear-gradient(135deg, #f59e0b, #d97706);
        color: white;
      }
      
      .offline-message {
        padding: 40px 16px;
        text-align: center;
        color: #64748b;
      }
      
      .offline-icon {
        font-size: 64px;
        margin-bottom: 16px;
        opacity: 0.5;
      }
      
      @keyframes slideUpBounce {
        0% { transform: translateX(-50%) translateY(100%); opacity: 0; }
        70% { transform: translateX(-50%) translateY(-10px); }
        100% { transform: translateX(-50%) translateY(0); opacity: 1; }
      }
      
      @keyframes bounce {
        0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
        40% { transform: translateY(-10px); }
        60% { transform: translateY(-5px); }
      }
      
      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
      }
    `;
    document.head.appendChild(styleSheet);

    initializeMap();
    requestLocation();
    loadEarnings();
    
    if (isOnline) {
      startReceivingRideRequests();
    }
    
    return () => {
      document.head.removeChild(styleSheet);
    };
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
        scale: 15,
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
    setTimeout(() => {
      if (isOnline && rideRequests.length === 0 && !currentRide) {
        const newRequest = {
          id: Date.now(),
          pickup: '123 Main St',
          destination: '456 Oak Ave',
          distance: '2.3 miles',
          estimatedEarnings: 8.50,
          passengerName: 'Sarah Johnson',
          rating: 4.8,
          estimatedTime: '12 min'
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
    
    setTimeout(() => {
      setCurrentRide((prev: any) => ({ ...prev, step: 'arrived_at_pickup' }));
    }, 8000);
  };

  const declineRide = (requestId: number) => {
    setRideRequests(prev => prev.filter(req => req.id !== requestId));
    if (isOnline) {
      setTimeout(() => startReceivingRideRequests(), 10000);
    }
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
      setTimeout(() => startReceivingRideRequests(), 3000);
    }
  };

  const toggleOnlineStatus = () => {
    setIsOnline(!isOnline);
    setRideRequests([]);
    setCurrentRide(null);
    
    if (currentLocation && map) {
      setTimeout(() => addCurrentLocationMarker(currentLocation), 100);
    }
  };

  const getStepDisplayText = (step: string) => {
    switch (step) {
      case 'driving_to_pickup':
        return 'Driving to pickup location';
      case 'arrived_at_pickup':
        return 'Arrived at pickup - waiting for passenger';
      case 'in_progress':
        return 'Trip in progress';
      default:
        return 'Processing...';
    }
  };

  return (
    <div className="driver-app-container">
      {/* Header */}
      <div className="driver-header">
        <h1 style={{ fontSize: '20px', fontWeight: '600', margin: 0 }}>🚗 Driver Hub</h1>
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

      {/* Online Status */}
      <div className={`driver-status-card ${isOnline ? 'status-online' : 'status-offline'}`}>
        <div className="status-indicator">
          <div className={`status-dot ${isOnline ? 'online-dot' : 'offline-dot'}`} />
          <span style={{
            fontSize: '18px',
            fontWeight: '600',
            color: isOnline ? '#166534' : '#374151'
          }}>
            {isOnline ? '🟢 Online & Available' : '⚫ Offline'}
          </span>
        </div>
        <button
          onClick={toggleOnlineStatus}
          className={`toggle-btn ${isOnline ? 'toggle-online' : 'toggle-offline'}`}
        >
          {isOnline ? '🛑 Go Offline' : '🚀 Go Online'}
        </button>
      </div>

      {/* Earnings */}
      <div className="earnings-card">
        <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#374151' }}>
          💰 Earnings
        </h3>
        <div className="earnings-grid">
          <div className="earning-item">
            <div className="earning-label">Today</div>
            <div className="earning-value">${earnings.today.toFixed(2)}</div>
          </div>
          <div className="earning-item">
            <div className="earning-label">This Week</div>
            <div className="earning-value">${earnings.thisWeek.toFixed(2)}</div>
          </div>
        </div>
      </div>

      {/* Map Area */}
      <div className="driver-map-container">
        <div 
          ref={mapRef}
          style={{
            width: '100%',
            height: '100%'
          }}
        />
      </div>

      {/* Ride Requests */}
      {rideRequests.length > 0 && (
        <div className="ride-request-panel">
          {rideRequests.map(request => (
            <div key={request.id}>
              <div className="request-header">
                <div className="request-icon">🚨</div>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#92400e', margin: 0 }}>
                  New Ride Request
                </h3>
              </div>
              
              <div className="request-details">
                <div className="detail-row">
                  <span className="detail-label">📍 Pickup:</span>
                  <span className="detail-value">{request.pickup}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">🎯 Destination:</span>
                  <span className="detail-value">{request.destination}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">📏 Distance:</span>
                  <span className="detail-value">{request.distance}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">⏱️ Est. Time:</span>
                  <span className="detail-value">{request.estimatedTime}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">💵 Estimated earnings:</span>
                  <span className="detail-value earnings-highlight">
                    ${request.estimatedEarnings.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="request-actions">
                <button
                  onClick={() => acceptRide(request)}
                  className="action-btn accept-btn"
                >
                  ✅ Accept
                </button>
                <button
                  onClick={() => declineRide(request.id)}
                  className="action-btn decline-btn"
                >
                  ❌ Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Current Ride */}
      {currentRide && (
        <div className="current-ride-panel">
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: '#166534' }}>
            🚗 Current Ride
          </h3>
          
          <div className="passenger-info">
            <div className="passenger-avatar">
              {currentRide.passengerName.split(' ').map((n: string) => n[0]).join('')}
            </div>
            <div>
              <div style={{ fontSize: '16px', fontWeight: '600' }}>{currentRide.passengerName}</div>
              <div style={{ fontSize: '14px', color: '#64748b' }}>⭐ {currentRide.rating}</div>
              <div style={{ fontSize: '14px', color: '#10b981', fontWeight: '600' }}>
                ${currentRide.estimatedEarnings.toFixed(2)} trip
              </div>
            </div>
          </div>
          
          <div style={{ marginBottom: '16px', padding: '12px', background: 'white', borderRadius: '8px' }}>
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#166534', marginBottom: '4px' }}>
              📍 Status: {getStepDisplayText(currentRide.step)}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>
              {currentRide.pickup} → {currentRide.destination}
            </div>
          </div>

          <div className="trip-actions">
            <button className="communication-btn call-btn">📞 Call</button>
            <button className="communication-btn message-btn">💬 Message</button>
          </div>

          {currentRide.step === 'arrived_at_pickup' && (
            <button
              onClick={() => setCurrentRide(prev => ({ ...prev, step: 'in_progress' }))}
              className="trip-btn start-trip-btn"
            >
              🚀 Start Trip
            </button>
          )}

          {currentRide.step === 'in_progress' && (
            <button
              onClick={completeRide}
              className="trip-btn complete-trip-btn"
            >
              🏁 Complete Trip
            </button>
          )}
        </div>
      )}

      {/* Driver Status when offline */}
      {!isOnline && !currentRide && rideRequests.length === 0 && (
        <div className="offline-message">
          <div className="offline-icon">🚗💤</div>
          <h3 style={{ marginBottom: '8px' }}>You're offline</h3>
          <p>Go online to start receiving ride requests and earning money!</p>
        </div>
      )}
    </div>
  );
}
