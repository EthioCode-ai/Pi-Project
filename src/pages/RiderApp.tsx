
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

  useEffect(() => {
    initializeMap();
    requestLocation();
    startNotificationSystem();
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
        strokeColor: '#3b82f6',
        strokeWeight: 6,
        strokeOpacity: 0.8
      }
    });

    newDirectionsRenderer.setMap(newMap);
    setMap(newMap);
    setDirectionsService(newDirectionsService);
    setDirectionsRenderer(newDirectionsRenderer);

    // Add click listener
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
        fillColor: '#3b82f6',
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
        background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
        color: 'white',
        padding: '20px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <h1 style={{ fontSize: '20px', fontWeight: '600', margin: 0 }}>RideShare</h1>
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
              <span>🕒</span>
              <span>Ride History</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px', cursor: 'pointer' }}>
              <span>💳</span>
              <span>Payment</span>
            </div>
          </div>
        </div>
      )}

      {/* Map Area */}
      <div 
        ref={mapRef}
        style={{
          height: '300px',
          margin: '16px',
          borderRadius: '12px',
          background: '#e0f2fe'
        }}
      />

      {/* Search Interface */}
      {currentStep === 'location' && (
        <div style={{ padding: '16px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Where to?</h2>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <input
              type="text"
              value={destinationInput}
              onChange={(e) => setDestinationInput(e.target.value)}
              placeholder="Enter destination or tap on map"
              style={{
                flex: 1,
                padding: '12px',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                fontSize: '14px'
              }}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  searchDestination();
                }
              }}
            />
            <button
              onClick={searchDestination}
              style={{
                background: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '12px 16px',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              🔍
            </button>
          </div>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <div style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '20px',
              padding: '8px 12px',
              fontSize: '12px',
              cursor: 'pointer'
            }}>🏠 Home</div>
            <div style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '20px',
              padding: '8px 12px',
              fontSize: '12px',
              cursor: 'pointer'
            }}>💼 Work</div>
            <div style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '20px',
              padding: '8px 12px',
              fontSize: '12px',
              cursor: 'pointer'
            }}>✈️ Airport</div>
          </div>
        </div>
      )}

      {/* Booking Interface */}
      {currentStep === 'booking' && (
        <div style={{ padding: '16px' }}>
          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '16px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: '700' }}>12</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>min</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>3.2 mi</div>
                <div style={{ fontSize: '12px', color: '#10b981' }}>Light traffic</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#3b82f6' }}>$12.50</div>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>Choose your ride</h3>
            
            <div style={{
              border: '2px solid #3b82f6',
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '12px',
              background: '#f0f8ff'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ fontSize: '20px' }}>🚗</div>
                  <div>
                    <div style={{ fontWeight: '600' }}>RideShare</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Affordable • 4 seats</div>
                    <div style={{ fontSize: '12px', color: '#10b981' }}>2 min away</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: '600' }}>$12.50</div>
                  <div style={{ fontSize: '10px', color: '#64748b' }}>Base + time + distance</div>
                </div>
              </div>
            </div>

            <div style={{
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '12px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ fontSize: '20px' }}>🚙</div>
                  <div>
                    <div style={{ fontWeight: '600' }}>Premium</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Luxury • High-end cars</div>
                    <div style={{ fontSize: '12px', color: '#10b981' }}>4 min away</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: '600' }}>$18.75</div>
                  <div style={{ fontSize: '10px', color: '#64748b' }}>Premium experience</div>
                </div>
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

          <button
            onClick={bookRide}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              padding: '16px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Request RideShare - $12.50
          </button>
        </div>
      )}

      {/* Active Ride */}
      {currentStep === 'ride-active' && currentRide && (
        <div style={{ padding: '16px' }}>
          <div style={{
            background: '#dcfce7',
            border: '1px solid #16a34a',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '16px'
          }}>
            <div style={{ marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                <div style={{ fontSize: '24px', marginRight: '12px' }}>👨‍💼</div>
                <div>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '16px' }}>John Driver</h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ fontSize: '12px' }}>⭐ 4.9</span>
                  </div>
                </div>
              </div>
              <p style={{ margin: '0 0 8px 0', fontSize: '14px' }}>
                Honda Civic • ABC-123
              </p>
              
              <div style={{ marginTop: '12px' }}>
                {currentRide.step >= 1 && <div style={{ fontSize: '14px', color: '#166534' }}>✅ Driver found</div>}
                {currentRide.step >= 2 && <div style={{ fontSize: '14px', color: '#166534' }}>✅ Driver arrived</div>}
                {currentRide.step >= 3 && <div style={{ fontSize: '14px', color: '#166534' }}>🎯 On your way</div>}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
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
              background: '#10b981',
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

          <button
            onClick={() => {
              if (confirm('Are you sure you want to cancel this ride?')) {
                startNewRide();
              }
            }}
            style={{
              width: '100%',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '12px',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            Cancel Ride
          </button>
        </div>
      )}

      {/* Trip Complete */}
      {currentStep === 'ride-complete' && (
        <div style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{ marginBottom: '24px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
            <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '8px' }}>Trip completed!</h2>
            <p style={{ color: '#64748b' }}>Hope you enjoyed your ride</p>
          </div>

          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '24px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span>Total fare</span>
              <span style={{ fontWeight: '600' }}>$12.50</span>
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
            <h3 style={{ fontSize: '16px', marginBottom: '12px' }}>Rate your driver</h3>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '16px' }}>
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '24px',
                    cursor: 'pointer'
                  }}
                  onClick={() => {
                    addNotification('⭐', 'Rating Submitted', `Thank you for rating ${star} stars!`);
                  }}
                >
                  ⭐
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={startNewRide}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              padding: '16px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            🚗 Book another ride
          </button>
        </div>
      )}
    </div>
  );
}
