
import React, { useState, useEffect, useRef } from 'react';

declare global {
  interface Window {
    google: any;
  }
}

export default function RiderApp() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [currentLocation, setCurrentLocation] = useState<any>(null);
  const [currentStep, setCurrentStep] = useState('location');
  const [destinationInput, setDestinationInput] = useState('');
  const [directionsService, setDirectionsService] = useState<any>(null);
  const [directionsRenderer, setDirectionsRenderer] = useState<any>(null);
  const [currentRide, setCurrentRide] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedRideType, setSelectedRideType] = useState('economy');

  useEffect(() => {
    // Add styles dynamically
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
      .rider-app-container {
        max-width: 375px;
        margin: 0 auto;
        background: white;
        min-height: 100vh;
        position: relative;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        box-shadow: 0 0 20px rgba(0,0,0,0.1);
      }
      
      .rider-header {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 20px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      
      .rider-map-container {
        height: 300px;
        margin: 16px;
        border-radius: 12px;
        background: #e0f2fe;
        position: relative;
        overflow: hidden;
      }
      
      .ride-options {
        padding: 16px;
        background: #f8fafc;
        border-radius: 12px;
        margin: 16px;
      }
      
      .ride-option {
        background: white;
        border: 2px solid #e2e8f0;
        border-radius: 12px;
        padding: 16px;
        margin-bottom: 12px;
        cursor: pointer;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      
      .ride-option:hover {
        border-color: #3b82f6;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      }
      
      .ride-option.selected {
        border-color: #3b82f6;
        background: linear-gradient(135deg, #f0f8ff, #e6f3ff);
        box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
      }
      
      .booking-panel {
        background: white;
        border-radius: 12px 12px 0 0;
        padding: 20px;
        box-shadow: 0 -4px 20px rgba(0,0,0,0.1);
      }
      
      .book-ride-btn {
        width: 100%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        border-radius: 12px;
        padding: 16px;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        transition: transform 0.2s ease;
      }
      
      .book-ride-btn:hover {
        transform: translateY(-2px);
      }
      
      .search-input {
        width: 100%;
        padding: 12px 16px;
        border: 2px solid #e2e8f0;
        border-radius: 25px;
        font-size: 14px;
        outline: none;
        transition: border-color 0.3s ease;
      }
      
      .search-input:focus {
        border-color: #3b82f6;
      }
      
      .ride-status-panel {
        position: fixed;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 375px;
        max-width: 100%;
        background: #dcfce7;
        border: 2px solid #16a34a;
        border-radius: 12px 12px 0 0;
        padding: 20px;
        box-shadow: 0 -4px 20px rgba(0,0,0,0.2);
      }
      
      .driver-card {
        display: flex;
        align-items: center;
        gap: 12px;
        background: white;
        padding: 12px;
        border-radius: 10px;
        margin-bottom: 16px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      }
      
      .driver-avatar {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background: linear-gradient(135deg, #667eea, #764ba2);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 18px;
        font-weight: bold;
      }
      
      .progress-bar {
        width: 100%;
        height: 6px;
        background: #e2e8f0;
        border-radius: 3px;
        overflow: hidden;
        margin: 12px 0;
      }
      
      .progress-fill {
        height: 100%;
        background: linear-gradient(135deg, #16a34a, #10b981);
        transition: width 0.5s ease;
      }
      
      .action-buttons {
        display: flex;
        gap: 12px;
        margin-top: 16px;
      }
      
      .action-btn {
        flex: 1;
        padding: 12px;
        border: none;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;
        transition: transform 0.2s ease;
      }
      
      .action-btn:hover {
        transform: translateY(-1px);
      }
      
      .call-btn {
        background: #3b82f6;
        color: white;
      }
      
      .message-btn {
        background: #10b981;
        color: white;
      }
      
      .cancel-btn {
        background: #ef4444;
        color: white;
      }
      
      .complete-panel {
        text-align: center;
        padding: 20px;
      }
      
      .complete-icon {
        font-size: 64px;
        margin-bottom: 16px;
      }
      
      .rating-stars {
        display: flex;
        justify-content: center;
        gap: 8px;
        margin: 16px 0;
      }
      
      .rating-star {
        font-size: 24px;
        cursor: pointer;
        transition: transform 0.2s ease;
      }
      
      .rating-star:hover {
        transform: scale(1.2);
      }
      
      .suggestion-chips {
        display: flex;
        gap: 8px;
        margin: 16px 0;
        flex-wrap: wrap;
      }
      
      .suggestion-chip {
        background: #f1f5f9;
        border: 1px solid #e2e8f0;
        border-radius: 20px;
        padding: 8px 12px;
        font-size: 12px;
        cursor: pointer;
        transition: all 0.2s ease;
      }
      
      .suggestion-chip:hover {
        background: #3b82f6;
        color: white;
        transform: translateY(-1px);
      }
      
      @keyframes slideUp {
        from { transform: translateY(100%); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
      
      .slide-up {
        animation: slideUp 0.3s ease-out;
      }
      
      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
      }
      
      .pulse {
        animation: pulse 2s infinite;
      }
    `;
    document.head.appendChild(styleSheet);

    initializeMap();
    requestLocation();
    startNotificationSystem();
    
    return () => {
      document.head.removeChild(styleSheet);
    };
  }, []);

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
    const newDirectionsService = new window.google.maps.DirectionsService();
    const newDirectionsRenderer = new window.google.maps.DirectionsRenderer({
      suppressMarkers: true,
      polylineOptions: {
        strokeColor: '#667eea',
        strokeWeight: 6,
        strokeOpacity: 0.8
      }
    });

    newDirectionsRenderer.setMap(newMap);
    setMap(newMap);
    setDirectionsService(newDirectionsService);
    setDirectionsRenderer(newDirectionsRenderer);

    newMap.addListener('click', (event: any) => {
      handleMapClick(event.latLng);
    });

    simulateNearbyDrivers(newMap);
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
        fillColor: '#667eea',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 3
      },
      animation: window.google.maps.Animation.DROP
    });
  };

  const simulateNearbyDrivers = (mapInstance: any) => {
    const drivers = [
      { lat: 40.7138, lng: -74.0050, name: 'John D.', rating: 4.9, eta: 2 },
      { lat: 40.7118, lng: -74.0070, name: 'Sarah M.', rating: 4.8, eta: 3 },
      { lat: 40.7148, lng: -74.0040, name: 'Mike R.', rating: 4.7, eta: 5 }
    ];

    drivers.forEach(driver => {
      new window.google.maps.Marker({
        position: { lat: driver.lat, lng: driver.lng },
        map: mapInstance,
        title: `${driver.name} - ${driver.eta} min away`,
        icon: {
          url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="14" fill="#10b981" stroke="white" stroke-width="2"/>
              <text x="16" y="20" text-anchor="middle" fill="white" font-size="14" font-family="Arial">🚗</text>
            </svg>
          `)}`,
          scaledSize: new window.google.maps.Size(32, 32),
          anchor: new window.google.maps.Point(16, 16)
        }
      });
    });
  };

  const searchDestination = () => {
    if (!destinationInput || !window.google || !map) return;

    const service = new window.google.maps.places.PlacesService(map);
    const request = {
      query: destinationInput,
      fields: ['name', 'geometry', 'formatted_address']
    };

    service.textSearch(request, (results: any, status: any) => {
      if (status === window.google.maps.places.PlacesServiceStatus.OK && results[0]) {
        const place = results[0];
        const destination = place.geometry.location;

        addDestinationMarker(destination, place.name);
        calculateRoute(currentLocation, destination);
        setCurrentStep('booking');
      }
    });
  };

  const addDestinationMarker = (position: any, title: string) => {
    if (!map || !window.google) return;

    new window.google.maps.Marker({
      position: position,
      map: map,
      title: title,
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 12,
        fillColor: '#ef4444',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 3
      },
      animation: window.google.maps.Animation.DROP
    });
  };

  const calculateRoute = (origin: any, destination: any) => {
    if (!directionsService || !directionsRenderer) return;

    const request = {
      origin: origin,
      destination: destination,
      travelMode: window.google.maps.TravelMode.DRIVING
    };

    directionsService.route(request, (result: any, status: any) => {
      if (status === 'OK') {
        directionsRenderer.setDirections(result);
        
        const bounds = new window.google.maps.LatLngBounds();
        bounds.extend(origin);
        bounds.extend(destination);
        map.fitBounds(bounds, { padding: 100 });
      }
    });
  };

  const handleMapClick = (latLng: any) => {
    if (currentStep === 'location') {
      addDestinationMarker(latLng, 'Selected Location');
      calculateRoute(currentLocation, latLng);
      setCurrentStep('booking');
    }
  };

  const bookRide = () => {
    setCurrentStep('ride-active');
    const ride = {
      step: 0,
      progress: 0,
      driverId: 'D123',
      driverName: 'John Driver',
      estimatedTime: 12
    };
    setCurrentRide(ride);
    startRideSimulation(ride);
  };

  const startRideSimulation = (ride: any) => {
    const steps = [
      { delay: 2000, step: 1, progress: 25, message: 'Driver found!' },
      { delay: 8000, step: 2, progress: 50, message: 'Driver arrived!' },
      { delay: 3000, step: 3, progress: 75, message: 'On your way!' },
      { delay: 15000, step: 4, progress: 100, message: 'Trip completed!' }
    ];

    let stepIndex = 0;
    const simulateStep = () => {
      if (stepIndex >= steps.length) {
        setCurrentStep('ride-complete');
        return;
      }

      setTimeout(() => {
        const currentStepData = steps[stepIndex];
        setCurrentRide((prev: any) => ({
          ...prev,
          step: currentStepData.step,
          progress: currentStepData.progress
        }));
        addNotification('🚗', 'Ride Update', currentStepData.message);
        stepIndex++;
        simulateStep();
      }, steps[stepIndex].delay);
    };

    simulateStep();
  };

  const startNotificationSystem = () => {
    setNotifications([
      {
        id: 1,
        icon: '🎉',
        title: 'Welcome bonus!',
        message: 'Get 20% off your next 3 rides',
        time: '2 min ago',
        read: false
      }
    ]);
  };

  const addNotification = (icon: string, title: string, message: string) => {
    const notification = {
      id: Date.now(),
      icon,
      title,
      message,
      time: 'now',
      read: false
    };
    
    setNotifications(prev => [notification, ...prev]);
  };

  const startNewRide = () => {
    setCurrentStep('location');
    setCurrentRide(null);
    setDestinationInput('');
    
    if (directionsRenderer) {
      directionsRenderer.setDirections({routes: []});
    }
  };

  const getRideTypePrice = () => {
    const prices = {
      economy: '$12.50',
      premium: '$18.75',
      xl: '$22.00'
    };
    return prices[selectedRideType as keyof typeof prices] || '$12.50';
  };

  return (
    <div className="rider-app-container">
      {/* Header */}
      <div className="rider-header">
        <h1 style={{ fontSize: '20px', fontWeight: '600', margin: 0 }}>🚗 RideShare</h1>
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

      {/* Map Area */}
      <div className="rider-map-container">
        <div 
          ref={mapRef}
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '12px'
          }}
        />
      </div>

      {/* Search Interface */}
      {currentStep === 'location' && (
        <div style={{ padding: '16px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>🎯 Where to?</h2>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <input
              type="text"
              value={destinationInput}
              onChange={(e) => setDestinationInput(e.target.value)}
              placeholder="Enter destination or tap on map"
              className="search-input"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  searchDestination();
                }
              }}
            />
            <button
              onClick={searchDestination}
              style={{
                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                color: 'white',
                border: 'none',
                borderRadius: '50%',
                width: '48px',
                height: '48px',
                cursor: 'pointer',
                fontSize: '16px'
              }}
            >
              🔍
            </button>
          </div>

          <div className="suggestion-chips">
            <div className="suggestion-chip" onClick={() => setDestinationInput('Home')}>🏠 Home</div>
            <div className="suggestion-chip" onClick={() => setDestinationInput('Work')}>💼 Work</div>
            <div className="suggestion-chip" onClick={() => setDestinationInput('Airport')}>✈️ Airport</div>
          </div>
        </div>
      )}

      {/* Booking Interface */}
      {currentStep === 'booking' && (
        <div className="booking-panel slide-up">
          <div style={{ marginBottom: '20px' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: '#f8fafc',
              padding: '16px',
              borderRadius: '12px',
              marginBottom: '16px'
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>12</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>min</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>3.2 mi</div>
                <div style={{ fontSize: '12px', color: '#10b981' }}>✅ Light traffic</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#667eea' }}>{getRideTypePrice()}</div>
              </div>
            </div>

            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>🚗 Choose your ride</h3>
            
            <div className="ride-option" 
                 onClick={() => setSelectedRideType('economy')}
                 style={selectedRideType === 'economy' ? {} : { background: 'white', border: '2px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ fontSize: '20px' }}>🚗</div>
                <div>
                  <div style={{ fontWeight: '600' }}>RideShare</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Affordable • 4 seats</div>
                  <div style={{ fontSize: '12px', color: '#10b981' }}>⏱️ 2 min away</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: '600' }}>$12.50</div>
                <div style={{ fontSize: '10px', color: '#64748b' }}>Base + time + distance</div>
              </div>
            </div>

            <div className="ride-option" 
                 onClick={() => setSelectedRideType('premium')}
                 style={selectedRideType === 'premium' ? {} : { background: 'white', border: '2px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ fontSize: '20px' }}>🚙</div>
                <div>
                  <div style={{ fontWeight: '600' }}>Premium</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Luxury • High-end cars</div>
                  <div style={{ fontSize: '12px', color: '#10b981' }}>⏱️ 4 min away</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: '600' }}>$18.75</div>
                <div style={{ fontSize: '10px', color: '#64748b' }}>Premium experience</div>
              </div>
            </div>

            <div className="ride-option" 
                 onClick={() => setSelectedRideType('xl')}
                 style={selectedRideType === 'xl' ? {} : { background: 'white', border: '2px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ fontSize: '20px' }}>🚐</div>
                <div>
                  <div style={{ fontWeight: '600' }}>RideXL</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>6+ passengers • Extra space</div>
                  <div style={{ fontSize: '12px', color: '#10b981' }}>⏱️ 6 min away</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: '600' }}>$22.00</div>
                <div style={{ fontSize: '10px', color: '#64748b' }}>Group travel</div>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{ fontSize: '16px' }}>💳</div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '500' }}>Visa ****4567</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>Default payment</div>
              </div>
              <button style={{
                marginLeft: 'auto',
                background: 'none',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                padding: '6px 12px',
                fontSize: '12px',
                cursor: 'pointer'
              }}>
                Change
              </button>
            </div>
          </div>

          <button onClick={bookRide} className="book-ride-btn">
            🚀 Request {selectedRideType.charAt(0).toUpperCase() + selectedRideType.slice(1)} - {getRideTypePrice()}
          </button>
        </div>
      )}

      {/* Active Ride */}
      {currentStep === 'ride-active' && currentRide && (
        <div className="ride-status-panel">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${currentRide.progress}%` }}></div>
          </div>

          <div className="driver-card">
            <div className="driver-avatar">JD</div>
            <div>
              <h4 style={{ margin: '0 0 4px 0', fontSize: '16px' }}>{currentRide.driverName}</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ fontSize: '12px' }}>⭐ 4.9</span>
              </div>
              <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#64748b' }}>
                Honda Civic • ABC-123
              </p>
            </div>
          </div>
          
          <div style={{ marginBottom: '16px' }}>
            {currentRide.step >= 1 && <div style={{ fontSize: '14px', color: '#166534', marginBottom: '4px' }}>✅ Driver found</div>}
            {currentRide.step >= 2 && <div style={{ fontSize: '14px', color: '#166534', marginBottom: '4px' }}>✅ Driver arrived</div>}
            {currentRide.step >= 3 && <div style={{ fontSize: '14px', color: '#166534', marginBottom: '4px' }}>🎯 On your way</div>}
          </div>

          <div className="action-buttons">
            <button className="action-btn call-btn">📞 Call</button>
            <button className="action-btn message-btn">💬 Message</button>
          </div>

          <button
            className="action-btn cancel-btn"
            style={{ width: '100%', marginTop: '12px' }}
            onClick={() => {
              if (confirm('Are you sure you want to cancel this ride?')) {
                startNewRide();
              }
            }}
          >
            ❌ Cancel Ride
          </button>
        </div>
      )}

      {/* Trip Complete */}
      {currentStep === 'ride-complete' && (
        <div className="complete-panel slide-up">
          <div className="complete-icon">🎉</div>
          <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '8px' }}>Trip completed!</h2>
          <p style={{ color: '#64748b', marginBottom: '24px' }}>Hope you enjoyed your ride</p>

          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '24px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span>Total fare</span>
              <span style={{ fontWeight: '600' }}>{getRideTypePrice()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span>Trip time</span>
              <span style={{ fontWeight: '600' }}>14 min</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Distance</span>
              <span style={{ fontWeight: '600' }}>3.2 mi</span>
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '16px', marginBottom: '12px' }}>⭐ Rate your driver</h3>
            <div className="rating-stars">
              {[1, 2, 3, 4, 5].map(star => (
                <span
                  key={star}
                  className="rating-star"
                  onClick={() => {
                    addNotification('⭐', 'Rating Submitted', `Thank you for rating ${star} stars!`);
                    setTimeout(() => startNewRide(), 2000);
                  }}
                >
                  ⭐
                </span>
              ))}
            </div>
          </div>

          <button onClick={startNewRide} className="book-ride-btn">
            🚗 Book another ride
          </button>
        </div>
      )}
    </div>
  );
}
