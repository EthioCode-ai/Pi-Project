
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
  const [rideHistory, setRideHistory] = useState<any[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const [weatherData, setWeatherData] = useState({ temp: 72, condition: 'Sunny' });
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    // Load Google Maps API if not already loaded
    if (!window.google) {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyCYJnVS_4EdeLrxACl4W5eTOCQiwgYTk28&libraries=places,geometry&callback=initMap`;
      script.async = true;
      script.defer = true;
      window.initMap = initializeMap;
      document.head.appendChild(script);
    } else {
      initializeMap();
    }

    // Initialize Speech Recognition
    initializeSpeechRecognition();
    
    requestLocation();
    startNotificationSystem();
    loadRideHistory();
    updateWeather();
    
    return () => {
      if (recognition) {
        recognition.stop();
      }
    };
  }, []);

  const initializeSpeechRecognition = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const newRecognition = new SpeechRecognition();
      
      newRecognition.continuous = false;
      newRecognition.interimResults = false;
      newRecognition.lang = 'en-US';
      
      newRecognition.onstart = () => {
        setIsListening(true);
        addNotification('🎤', 'Voice Search', 'Listening... Say your destination');
      };
      
      newRecognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setDestinationInput(transcript);
        searchDestination(transcript);
        setIsListening(false);
      };
      
      newRecognition.onerror = () => {
        setIsListening(false);
        addNotification('❌', 'Voice Search', 'Voice search failed. Please try again.');
      };
      
      newRecognition.onend = () => {
        setIsListening(false);
      };
      
      setRecognition(newRecognition);
    }
  };

  const initializeMap = () => {
    if (!window.google || !mapRef.current) return;

    const mapOptions = {
      zoom: 15,
      center: { lat: 40.7128, lng: -74.0060 },
      styles: [
        {
          featureType: 'all',
          elementType: 'geometry',
          stylers: [{ color: '#1a1a1a' }]
        },
        {
          featureType: 'all',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#ffffff' }]
        },
        {
          featureType: 'all',
          elementType: 'labels.text.stroke',
          stylers: [{ color: '#1a1a1a' }]
        },
        {
          featureType: 'road',
          elementType: 'geometry',
          stylers: [{ color: '#2a2a2a' }]
        },
        {
          featureType: 'water',
          elementType: 'geometry',
          stylers: [{ color: '#0f172a' }]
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
      const marker = new window.google.maps.Marker({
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
      
      // Animate driver movement
      setInterval(() => {
        const currentPos = marker.getPosition();
        if (currentPos) {
          const newLat = currentPos.lat() + (Math.random() - 0.5) * 0.001;
          const newLng = currentPos.lng() + (Math.random() - 0.5) * 0.001;
          marker.setPosition(new window.google.maps.LatLng(newLat, newLng));
        }
      }, 5000);
    });
  };

  const startVoiceSearch = () => {
    if (recognition && !isListening) {
      recognition.start();
    } else {
      addNotification('❌', 'Voice Search', 'Voice search not supported in this browser');
    }
  };

  const searchDestination = (query: string) => {
    if (!query || !window.google || !map) return;

    const service = new window.google.maps.places.PlacesService(map);
    const request = {
      query: query,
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
      },
      {
        id: 2,
        icon: '⭐',
        title: 'Rate your last ride',
        message: 'How was your trip with Sarah?',
        time: '1 hour ago',
        read: false
      },
      {
        id: 3,
        icon: '💳',
        title: 'Payment successful',
        message: '$12.50 charged to Visa ****4567',
        time: '2 hours ago',
        read: true
      }
    ]);
  };

  const loadRideHistory = () => {
    setRideHistory([
      { destination: 'Starbucks Coffee', date: '2 hours ago', price: '$12.50' },
      { destination: 'Downtown Office', date: 'Yesterday', price: '$8.75' },
      { destination: 'Airport Terminal', date: '3 days ago', price: '$45.20' }
    ]);
  };

  const updateWeather = () => {
    const weather = {
      temp: Math.floor(Math.random() * 30) + 60,
      condition: ['☀️ Sunny', '⛅ Partly Cloudy', '🌧️ Rainy'][Math.floor(Math.random() * 3)]
    };
    setWeatherData(weather);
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

  const toggleNotifications = () => {
    const panel = document.getElementById('notificationsPanel');
    if (panel) {
      const isVisible = panel.classList.contains('show');
      if (isVisible) {
        panel.classList.remove('show');
      } else {
        panel.classList.add('show');
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      }
    }
  };

  const toggleProfile = () => {
    const panel = document.getElementById('profilePanel');
    if (panel) {
      const isVisible = panel.classList.contains('show');
      if (isVisible) {
        panel.classList.remove('show');
      } else {
        panel.classList.add('show');
      }
    }
  };

  const rateDriver = (rating: number) => {
    addNotification('⭐', 'Rating Submitted', `Thank you for rating ${rating} stars!`);
    setTimeout(() => startNewRide(), 2000);
  };

  return (
    <div style={{
      maxWidth: '375px',
      margin: '0 auto',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh',
      position: 'relative',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      boxShadow: '0 0 20px rgba(0,0,0,0.3)',
      overflow: 'hidden'
    }}>
      {/* Enhanced Header */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))',
        backdropFilter: 'blur(20px)',
        color: 'white',
        padding: '20px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative',
        zIndex: 100,
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
          <div style={{ fontSize: '20px', animation: 'pulse 2s infinite' }}>📍</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '16px', fontWeight: '600', color: 'white' }}>
              Current Location
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.8)' }}>
              Tap to change pickup location
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button 
            onClick={toggleNotifications}
            style={{
              position: 'relative',
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
              cursor: 'pointer',
              backdropFilter: 'blur(10px)'
            }}
          >
            🔔
            <span style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              background: '#ef4444',
              color: 'white',
              borderRadius: '50%',
              width: '18px',
              height: '18px',
              fontSize: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '600'
            }}>
              {notifications.filter(n => !n.read).length}
            </span>
          </button>
          <div 
            onClick={toggleProfile}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
              cursor: 'pointer',
              backdropFilter: 'blur(10px)'
            }}
          >
            👤
          </div>
        </div>
      </div>

      {/* Enhanced Map Area */}
      <div style={{
        height: '350px',
        margin: '16px',
        borderRadius: '20px',
        background: '#0f172a',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
        border: '2px solid rgba(255,255,255,0.1)'
      }}>
        <div 
          ref={mapRef}
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '18px'
          }}
        />
        
        {/* Map Overlay Controls */}
        <div style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          <button 
            onClick={() => {
              if (currentLocation && map) {
                map.setCenter(currentLocation);
                map.setZoom(16);
              }
            }}
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.9)',
              border: 'none',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
              cursor: 'pointer',
              transition: 'transform 0.2s ease',
              backdropFilter: 'blur(10px)'
            }}
          >
            🎯
          </button>
          {currentStep === 'ride-active' && (
            <div style={{
              background: 'rgba(16, 185, 129, 0.9)',
              color: 'white',
              borderRadius: '12px',
              padding: '8px 12px',
              textAlign: 'center',
              backdropFilter: 'blur(10px)'
            }}>
              <div style={{ fontSize: '10px', opacity: 0.8 }}>Ride Time</div>
              <div style={{ fontSize: '14px', fontWeight: '600' }}>12:34</div>
            </div>
          )}
        </div>

        {/* Weather Widget */}
        <div style={{
          position: 'absolute',
          top: '16px',
          left: '16px',
          background: 'rgba(255,255,255,0.9)',
          backdropFilter: 'blur(10px)',
          borderRadius: '12px',
          padding: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '14px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
          zIndex: 10
        }}>
          <div style={{ fontSize: '18px' }}>{weatherData.condition.split(' ')[0]}</div>
          <div>
            <div style={{ fontWeight: '600', color: '#1f2937' }}>{weatherData.temp}°F</div>
            <div style={{ color: '#64748b', fontSize: '12px' }}>
              {weatherData.condition.split(' ').slice(1).join(' ')}
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Bottom Panel */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(255,255,255,0.9))',
        borderRadius: '25px 25px 0 0',
        marginTop: 'auto',
        boxShadow: '0 -8px 32px rgba(0,0,0,0.2)',
        maxHeight: '60vh',
        overflowY: 'auto',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.2)'
      }}>
        {/* Location Search */}
        {currentStep === 'location' && (
          <div style={{ padding: '24px' }}>
            <div style={{ marginBottom: '20px' }}>
              <h2 style={{
                fontSize: '28px',
                fontWeight: '700',
                marginBottom: '16px',
                color: '#1f2937',
                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                🎯 Where to?
              </h2>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
                {['🏠 Home', '💼 Work', '✈️ Airport'].map(suggestion => (
                  <div 
                    key={suggestion}
                    onClick={() => setDestinationInput(suggestion.split(' ')[1])}
                    style={{
                      background: 'linear-gradient(135deg, #f1f5f9, #e2e8f0)',
                      border: '1px solid #e2e8f0',
                      borderRadius: '20px',
                      padding: '8px 12px',
                      fontSize: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {suggestion}
                  </div>
                ))}
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', alignItems: 'center' }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <input
                  type="text"
                  value={destinationInput}
                  onChange={(e) => setDestinationInput(e.target.value)}
                  placeholder="Enter destination or tap on map"
                  style={{
                    width: '100%',
                    padding: '16px 20px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '25px',
                    fontSize: '16px',
                    outline: 'none',
                    transition: 'all 0.3s ease',
                    background: 'rgba(248, 250, 252, 0.8)',
                    backdropFilter: 'blur(10px)'
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      searchDestination(destinationInput);
                    }
                  }}
                />
              </div>
              <button
                onClick={() => searchDestination(destinationInput)}
                style={{
                  background: 'linear-gradient(135deg, #667eea, #764ba2)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  width: '50px',
                  height: '50px',
                  cursor: 'pointer',
                  fontSize: '18px',
                  transition: 'transform 0.2s ease',
                  boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
                }}
              >
                🔍
              </button>
              <button 
                onClick={startVoiceSearch}
                style={{
                  background: isListening ? 
                    'linear-gradient(135deg, #ef4444, #dc2626)' : 
                    'linear-gradient(135deg, #f59e0b, #d97706)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  width: '50px',
                  height: '50px',
                  cursor: 'pointer',
                  fontSize: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)',
                  animation: isListening ? 'pulse 1s infinite' : 'none'
                }}
              >
                🎤
              </button>
            </div>

            <div>
              <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#374151' }}>
                📍 Recent destinations
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {rideHistory.map((ride, index) => (
                  <div 
                    key={index}
                    onClick={() => {
                      setDestinationInput(ride.destination);
                      searchDestination(ride.destination);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px',
                      background: 'rgba(248, 250, 252, 0.8)',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      backdropFilter: 'blur(10px)'
                    }}
                  >
                    <div style={{
                      fontSize: '18px',
                      width: '40px',
                      height: '40px',
                      background: 'white',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                    }}>
                      📍
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '600', color: '#1f2937', fontSize: '14px' }}>
                        {ride.destination}
                      </div>
                      <div style={{ color: '#64748b', fontSize: '12px', marginTop: '2px' }}>
                        {ride.date}
                      </div>
                    </div>
                    <div style={{ fontSize: '12px', color: '#10b981', fontWeight: '600' }}>
                      {ride.price}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Booking Interface */}
        {currentStep === 'booking' && (
          <div style={{ padding: '24px' }}>
            <div style={{
              background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
              border: '1px solid #e2e8f0',
              borderRadius: '16px',
              padding: '20px',
              marginBottom: '24px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '32px', fontWeight: '700', color: '#1e293b', lineHeight: '1' }}>12</span>
                  <span style={{ fontSize: '14px', color: '#64748b' }}>min</span>
                </div>
                <div style={{ textAlign: 'center', flex: 1, margin: '0 20px' }}>
                  <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b', marginBottom: '4px' }}>
                    3.2 mi
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: '#10b981',
                    background: 'rgba(16, 185, 129, 0.1)',
                    padding: '4px 8px',
                    borderRadius: '12px',
                    display: 'inline-block'
                  }}>
                    ✅ Light traffic
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '32px', fontWeight: '700', color: '#667eea', lineHeight: '1' }}>
                    {getRideTypePrice()}
                  </span>
                </div>
              </div>
            </div>
            
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: '#1f2937' }}>
                🚗 Choose your ride
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { type: 'economy', icon: '🚗', name: 'RideShare', features: 'Affordable • 4 seats', price: '$12.50', eta: '2 min' },
                  { type: 'premium', icon: '🚙', name: 'Premium', features: 'Luxury • High-end cars', price: '$18.75', eta: '4 min' },
                  { type: 'xl', icon: '🚐', name: 'RideXL', features: '6+ passengers • Extra space', price: '$22.00', eta: '6 min' }
                ].map(option => (
                  <div 
                    key={option.type}
                    onClick={() => setSelectedRideType(option.type)}
                    style={{
                      background: selectedRideType === option.type ? 
                        'linear-gradient(135deg, #f0f8ff, #e6f3ff)' : 'white',
                      border: selectedRideType === option.type ? '2px solid #3b82f6' : '2px solid #e2e8f0',
                      borderRadius: '16px',
                      padding: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      position: 'relative',
                      overflow: 'hidden',
                      boxShadow: selectedRideType === option.type ? 
                        '0 8px 25px rgba(59, 130, 246, 0.2)' : '0 2px 8px rgba(0,0,0,0.05)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{
                        fontSize: '24px',
                        width: '50px',
                        height: '50px',
                        background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                      }}>
                        {option.icon}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937', marginBottom: '4px' }}>
                          {option.name}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '6px' }}>
                          {option.features}
                        </div>
                        <div style={{
                          fontSize: '12px',
                          color: '#10b981',
                          fontWeight: '500',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}>
                          <div style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            background: '#10b981',
                            animation: 'pulse 2s infinite'
                          }} />
                          {option.eta} away
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '20px', fontWeight: '700', color: '#1f2937', marginBottom: '2px' }}>
                          {option.price}
                        </div>
                        <div style={{ fontSize: '10px', color: '#64748b' }}>
                          Base + time + distance
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
              <div style={{ marginBottom: '20px' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '16px',
                  background: 'rgba(248, 250, 252, 0.8)',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  backdropFilter: 'blur(10px)'
                }}>
                  <div style={{
                    fontSize: '20px',
                    width: '40px',
                    height: '40px',
                    background: 'white',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}>
                    💳
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '600', color: '#1f2937', fontSize: '14px' }}>
                      Visa ****4567
                    </div>
                    <div style={{ color: '#64748b', fontSize: '12px' }}>
                      Default payment
                    </div>
                  </div>
                  <button style={{
                    background: 'none',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    padding: '8px 12px',
                    fontSize: '12px',
                    cursor: 'pointer',
                    color: '#374151',
                    transition: 'all 0.2s ease'
                  }}>
                    Change
                  </button>
                </div>
              </div>
              <button 
                onClick={bookRide}
                style={{
                  width: '100%',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '16px',
                  padding: '18px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
                }}
              >
                🚀 Request {selectedRideType.charAt(0).toUpperCase() + selectedRideType.slice(1)} - {getRideTypePrice()}
              </button>
            </div>
          </div>
        )}

        {/* Trip Complete */}
        {currentStep === 'ride-complete' && (
          <div style={{ padding: '24px', textAlign: 'center' }}>
            <div style={{ marginBottom: '32px' }}>
              <div style={{ fontSize: '64px', marginBottom: '16px' }}>🎉</div>
              <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1f2937', marginBottom: '8px' }}>
                Trip completed!
              </h2>
              <p style={{ color: '#64748b', fontSize: '16px' }}>
                Hope you enjoyed your ride
              </p>
            </div>
            
            <div style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '20px',
              marginBottom: '32px'
            }}>
              {[
                { label: 'Total fare', value: getRideTypePrice() },
                { label: 'Trip time', value: '14 min' },
                { label: 'Distance', value: '3.2 mi' }
              ].map(item => (
                <div key={item.label} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid #e2e8f0'
                }}>
                  <div style={{ color: '#64748b', fontSize: '14px' }}>{item.label}</div>
                  <div style={{ fontWeight: '600', color: '#1f2937', fontSize: '14px' }}>{item.value}</div>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>
                ⭐ Rate your driver
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '16px',
                  color: 'white'
                }}>
                  JD
                </div>
                <div style={{ fontWeight: '600', color: '#1f2937' }}>John Driver</div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '24px' }}>
                {[1, 2, 3, 4, 5].map(star => (
                  <span
                    key={star}
                    onClick={() => rateDriver(star)}
                    style={{
                      fontSize: '32px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      opacity: 0.3
                    }}
                    onMouseEnter={(e) => {
                      const stars = document.querySelectorAll('[data-star]');
                      stars.forEach((s, i) => {
                        (s as HTMLElement).style.opacity = i < star ? '1' : '0.3';
                      });
                    }}
                    data-star={star}
                  >
                    ⭐
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button style={{
                flex: 1,
                background: '#f1f5f9',
                color: '#475569',
                border: '1px solid #d1d5db',
                borderRadius: '12px',
                padding: '12px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}>
                📧 Email receipt
              </button>
              <button 
                onClick={startNewRide}
                style={{
                  flex: 2,
                  background: 'linear-gradient(135deg, #667eea, #764ba2)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
                }}
              >
                🚗 Book another ride
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Active Ride Status - Enhanced */}
      {currentStep === 'ride-active' && currentRide && (
        <div style={{
          position: 'fixed',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '375px',
          maxWidth: '100%',
          background: 'linear-gradient(135deg, #dcfce7, #bbf7d0)',
          border: '2px solid #16a34a',
          borderRadius: '20px 20px 0 0',
          padding: '24px',
          boxShadow: '0 -8px 32px rgba(0,0,0,0.2)',
          zIndex: 1000,
          animation: 'slideUpBounce 0.5s ease-out'
        }}>
          <div style={{ marginBottom: '20px' }}>
            <div style={{
              width: '100%',
              height: '8px',
              background: 'rgba(255,255,255,0.3)',
              borderRadius: '4px',
              overflow: 'hidden',
              marginBottom: '12px'
            }}>
              <div style={{
                height: '100%',
                background: 'linear-gradient(135deg, #16a34a, #10b981)',
                borderRadius: '4px',
                transition: 'width 0.5s ease',
                width: `${currentRide.progress}%`
              }} />
            </div>
          </div>

          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '20px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                overflow: 'hidden',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
              }}>
                <img 
                  src="https://ui-avatars.com/api/?name=John+Driver&background=3b82f6&color=fff" 
                  alt="Driver"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', marginBottom: '4px' }}>
                  {currentRide.driverName}
                </div>
                <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>
                  ⭐ 4.9 • 1,247 trips
                </div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Honda Civic • ABC-123
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '16px',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  background: '#3b82f6',
                  color: 'white'
                }}>
                  📞
                </button>
                <button style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '16px',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  background: '#8b5cf6',
                  color: 'white'
                }}>
                  💬
                </button>
              </div>
            </div>
          </div>

          <button 
            onClick={() => {
              if (confirm('Are you sure you want to cancel this ride?')) {
                startNewRide();
              }
            }}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #ef4444, #dc2626)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              padding: '14px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}
          >
            ❌ Cancel ride
          </button>
        </div>
      )}

      {/* Enhanced Notifications Panel */}
      <div 
        id="notificationsPanel"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          width: '320px',
          height: '100vh',
          background: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(20px)',
          boxShadow: '-4px 0 20px rgba(0,0,0,0.1)',
          zIndex: 2000,
          transform: 'translateX(100%)',
          transition: 'transform 0.3s ease',
          overflowY: 'auto'
        }}
        className={menuOpen ? 'show' : ''}
      >
        <div style={{
          padding: '20px',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', margin: 0 }}>
            🔔 Notifications
          </h3>
          <button 
            onClick={toggleNotifications}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#64748b',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              transition: 'all 0.2s ease'
            }}
          >
            ×
          </button>
        </div>
        <div style={{ padding: '8px' }}>
          {notifications.map(notif => (
            <div 
              key={notif.id}
              style={{
                display: 'flex',
                gap: '12px',
                padding: '16px 12px',
                borderRadius: '12px',
                marginBottom: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                borderLeft: '3px solid transparent',
                background: notif.read ? 'transparent' : 'linear-gradient(135deg, #f0f9ff, #e0f2fe)',
                borderLeftColor: notif.read ? 'transparent' : '#3b82f6'
              }}
            >
              <div style={{
                fontSize: '20px',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: '#f1f5f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {notif.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '600', color: '#1f2937', fontSize: '14px', marginBottom: '4px' }}>
                  {notif.title}
                </div>
                <div style={{ color: '#64748b', fontSize: '13px', lineHeight: '1.4', marginBottom: '4px' }}>
                  {notif.message}
                </div>
                <div style={{ color: '#9ca3af', fontSize: '11px' }}>
                  {notif.time}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Enhanced Profile Panel */}
      <div 
        id="profilePanel"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          width: '320px',
          height: '100vh',
          background: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(20px)',
          boxShadow: '-4px 0 20px rgba(0,0,0,0.1)',
          zIndex: 2000,
          transform: 'translateX(100%)',
          transition: 'transform 0.3s ease',
          overflowY: 'auto'
        }}
      >
        <div style={{
          background: 'linear-gradient(135deg, #667eea, #764ba2)',
          color: 'white',
          padding: '24px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          position: 'relative'
        }}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '24px',
            backdropFilter: 'blur(10px)'
          }}>
            👤
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '20px', fontWeight: '600', marginBottom: '4px' }}>
              John Rider
            </div>
            <div style={{ fontSize: '14px', opacity: 0.9 }}>
              ⭐ 4.8 • Gold Member
            </div>
          </div>
          <button 
            onClick={toggleProfile}
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              color: 'white',
              fontSize: '18px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backdropFilter: 'blur(10px)',
              transition: 'all 0.2s ease'
            }}
          >
            ×
          </button>
        </div>
        <div style={{ padding: '24px 20px' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '16px',
            marginBottom: '32px',
            textAlign: 'center'
          }}>
            {[
              { value: rideHistory.length, label: 'Total Rides' },
              { value: '$247', label: 'This Month' },
              { value: '4.8', label: 'Rating' }
            ].map(stat => (
              <div key={stat.label} style={{
                padding: '16px 12px',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '12px'
              }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#1f2937', marginBottom: '4px' }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { icon: '📋', text: 'Ride History' },
              { icon: '💳', text: 'Payment Methods' },
              { icon: '⚙️', text: 'Settings' }
            ].map(item => (
              <div key={item.text} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                padding: '16px 12px',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                border: '1px solid transparent'
              }}>
                <div style={{
                  fontSize: '18px',
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #f1f5f9, #e2e8f0)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {item.icon}
                </div>
                <div style={{ fontWeight: '500', color: '#374151' }}>
                  {item.text}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { 
            opacity: 1;
            transform: scale(1);
          }
          50% { 
            opacity: 0.7;
            transform: scale(0.95);
          }
        }
        
        @keyframes slideUpBounce {
          0% { 
            transform: translateX(-50%) translateY(100%); 
            opacity: 0; 
          }
          70% { 
            transform: translateX(-50%) translateY(-10px); 
          }
          100% { 
            transform: translateX(-50%) translateY(0); 
            opacity: 1; 
          }
        }

        .show {
          transform: translateX(0) !important;
        }
      `}</style>
    </div>
  );
}
