
import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Clock, Phone, MessageCircle, Star, User, CreditCard, Menu, Search } from 'lucide-react';

declare global {
  interface Window {
    google: any;
  }
}

interface RideOption {
  id: string;
  name: string;
  description: string;
  icon: string;
  price: number;
  eta: number;
  multiplier: number;
}

export default function RiderApp() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number} | null>(null);
  const [destination, setDestination] = useState<string>('');
  const [selectedRide, setSelectedRide] = useState<string>('standard');
  const [currentStep, setCurrentStep] = useState<'booking' | 'searching' | 'matched' | 'pickup' | 'riding'>('booking');
  const [rideData, setRideData] = useState<any>(null);
  const [showMenu, setShowMenu] = useState(false);

  const rideOptions: RideOption[] = [
    { id: 'economy', name: 'Economy', description: 'Affordable rides', icon: '🚗', price: 12.50, eta: 8, multiplier: 1.0 },
    { id: 'standard', name: 'Standard', description: 'Reliable everyday rides', icon: '🚙', price: 18.75, eta: 5, multiplier: 1.2 },
    { id: 'premium', name: 'Premium', description: 'High-end vehicles', icon: '🚘', price: 28.90, eta: 7, multiplier: 1.8 },
    { id: 'xl', name: 'XL', description: 'Extra space for groups', icon: '🚐', price: 24.60, eta: 10, multiplier: 1.5 }
  ];

  useEffect(() => {
    // Prevent multiple initializations
    if (!map) {
      initializeMap();
      getCurrentLocation();
    }
  }, []);

  const initializeMap = () => {
    // Check if Google Maps is already loaded and prevent duplicate initialization
    if (window.google && window.google.maps && !map) {
      if (mapRef.current) {
        const mapInstance = new window.google.maps.Map(mapRef.current, {
          center: { lat: 40.7128, lng: -74.0060 },
          zoom: 15,
          styles: [
            {
              featureType: 'poi',
              elementType: 'labels',
              stylers: [{ visibility: 'off' }]
            },
            {
              featureType: 'transit.station',
              elementType: 'labels',
              stylers: [{ visibility: 'off' }]
            },
            {
              featureType: 'road',
              elementType: 'geometry',
              stylers: [{ color: '#f5f5f5' }]
            },
            {
              featureType: 'water',
              elementType: 'geometry',
              stylers: [{ color: '#c9c9c9' }]
            }
          ],
          disableDefaultUI: true,
          zoomControl: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          gestureHandling: 'cooperative'
        });
        setMap(mapInstance);
      }
      return;
    }

    // Load Google Maps API if not already loaded
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dOaTgaW8UOhvLM&libraries=places,geometry,marker&loading=async`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (mapRef.current && window.google) {
        const mapInstance = new window.google.maps.Map(mapRef.current, {
          center: { lat: 40.7128, lng: -74.0060 },
          zoom: 15,
          styles: [
            {
              featureType: 'poi',
              elementType: 'labels',
              stylers: [{ visibility: 'off' }]
            },
            {
              featureType: 'transit.station',
              elementType: 'labels',
              stylers: [{ visibility: 'off' }]
            },
            {
              featureType: 'road',
              elementType: 'geometry',
              stylers: [{ color: '#f5f5f5' }]
            },
            {
              featureType: 'water',
              elementType: 'geometry',
              stylers: [{ color: '#c9c9c9' }]
            }
          ],
          disableDefaultUI: true,
          zoomControl: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          gestureHandling: 'cooperative'
        });
        setMap(mapInstance);
      }
    };
    script.onerror = () => {
      console.error('Failed to load Google Maps API');
      // Fallback to a static map representation
      if (mapRef.current) {
        mapRef.current.innerHTML = `
          <div style="
            height: 100%; 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            text-align: center;
            padding: 20px;
          ">
            <div>
              <div style="font-size: 48px; margin-bottom: 16px;">🗺️</div>
              <div style="font-size: 18px; font-weight: 600; margin-bottom: 8px;">Map Unavailable</div>
              <div style="font-size: 14px; opacity: 0.8;">Please check your internet connection</div>
            </div>
          </div>
        `;
      }
    };
    document.head.appendChild(script);
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCurrentLocation(location);
        },
        () => {
          // Fallback to NYC if location access denied
          setCurrentLocation({ lat: 40.7128, lng: -74.0060 });
        }
      );
    } else {
      setCurrentLocation({ lat: 40.7128, lng: -74.0060 });
    }
  };

  useEffect(() => {
    if (map && currentLocation && window.google) {
      map.setCenter(currentLocation);
      
      // Add current location marker with pulsing effect using AdvancedMarkerElement
      const currentLocationElement = document.createElement('div');
      currentLocationElement.innerHTML = `
        <div style="
          width: 24px; 
          height: 24px; 
          background: #3B82F6; 
          border: 3px solid white; 
          border-radius: 50%; 
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.3);
          animation: pulse 2s infinite;
        "></div>
        <style>
          @keyframes pulse {
            0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7); }
            70% { box-shadow: 0 0 0 10px rgba(59, 130, 246, 0); }
            100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
          }
        </style>
      `;
      
      const currentLocationMarker = new window.google.maps.marker.AdvancedMarkerElement({
        position: currentLocation,
        map: map,
        content: currentLocationElement,
        title: 'Your Location'
      });

      // Add info window for current location
      const currentLocationInfo = new window.google.maps.InfoWindow({
        content: `
          <div style="padding: 8px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            <div style="font-weight: 600; color: #1f2937; margin-bottom: 4px;">📍 You are here</div>
            <div style="font-size: 12px; color: #6b7280;">Current location</div>
          </div>
        `
      });

      currentLocationMarker.addListener('click', () => {
        currentLocationInfo.open(map, currentLocationMarker);
      });

      // Add nearby driver markers with realistic positioning
      const drivers = [
        { lat: currentLocation.lat + 0.005, lng: currentLocation.lng + 0.003, id: 'driver-1', name: 'Alex R.', eta: '2 min' },
        { lat: currentLocation.lat - 0.003, lng: currentLocation.lng + 0.007, id: 'driver-2', name: 'Sarah M.', eta: '4 min' },
        { lat: currentLocation.lat + 0.008, lng: currentLocation.lng - 0.004, id: 'driver-3', name: 'Mike T.', eta: '5 min' },
        { lat: currentLocation.lat - 0.007, lng: currentLocation.lng - 0.003, id: 'driver-4', name: 'Lisa K.', eta: '6 min' },
        { lat: currentLocation.lat + 0.002, lng: currentLocation.lng + 0.009, id: 'driver-5', name: 'John D.', eta: '7 min' }
      ];

      drivers.forEach((driver, index) => {
        const driverElement = document.createElement('div');
        driverElement.innerHTML = `
          <div style="
            width: 36px; 
            height: 36px; 
            background: #10B981; 
            border: 2px solid white; 
            border-radius: 50%; 
            display: flex; 
            align-items: center; 
            justify-content: center; 
            font-size: 18px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            cursor: pointer;
          ">🚗</div>
        `;
        
        const driverMarker = new window.google.maps.marker.AdvancedMarkerElement({
          position: { lat: driver.lat, lng: driver.lng },
          map: map,
          content: driverElement,
          title: `${driver.name} - ${driver.eta} away`
        });

        // Add info window for each driver
        const driverInfo = new window.google.maps.InfoWindow({
          content: `
            <div style="padding: 12px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; min-width: 150px;">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                <div style="font-size: 20px;">🚗</div>
                <div>
                  <div style="font-weight: 600; color: #1f2937;">${driver.name}</div>
                  <div style="font-size: 12px; color: #10b981;">Available</div>
                </div>
              </div>
              <div style="font-size: 14px; color: #374151; margin-bottom: 4px;">
                <strong>ETA:</strong> ${driver.eta}
              </div>
              <div style="font-size: 12px; color: #6b7280;">
                4.8 ⭐ • Toyota Camry
              </div>
            </div>
          `
        });

        driverMarker.addListener('click', () => {
          driverInfo.open(map, driverMarker);
        });

        // Animate driver markers slightly
        setTimeout(() => {
          if (driverMarker.getAnimation() !== null) {
            driverMarker.setAnimation(null);
          }
        }, 1000 + index * 200);
      });

      // Add search box functionality
      if (window.google.maps.places) {
        const searchBox = new window.google.maps.places.SearchBox(
          document.querySelector('.destination-input') as HTMLInputElement
        );

        map.addListener('bounds_changed', () => {
          searchBox.setBounds(map.getBounds() as google.maps.LatLngBounds);
        });

        searchBox.addListener('places_changed', () => {
          const places = searchBox.getPlaces();
          if (places && places.length > 0) {
            const place = places[0];
            if (place.geometry && place.geometry.location) {
              map.setCenter(place.geometry.location);
              map.setZoom(16);
              
              // Add destination marker
              const destinationElement = document.createElement('div');
              destinationElement.innerHTML = `
                <div style="
                  width: 32px; 
                  height: 40px; 
                  background: #EF4444; 
                  border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
                  display: flex; 
                  align-items: center; 
                  justify-content: center; 
                  color: white;
                  font-size: 16px;
                  font-weight: bold;
                  box-shadow: 0 4px 8px rgba(0,0,0,0.3);
                  position: relative;
                ">📍</div>
              `;
              
              new window.google.maps.marker.AdvancedMarkerElement({
                position: place.geometry.location,
                map: map,
                content: destinationElement,
                title: 'Destination'
              });
            }
          }
        });
      }
    }
  }, [map, currentLocation]);

  const handleBookRide = () => {
    setCurrentStep('searching');
    setTimeout(() => {
      setRideData({
        driver: 'Michael Chen',
        rating: 4.9,
        vehicle: 'Tesla Model 3',
        plate: 'NYU 4821',
        eta: 3,
        photo: '/api/placeholder/64/64'
      });
      setCurrentStep('matched');
    }, 3000);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  return (
    <div style={{
      maxWidth: '450px',
      margin: '0 auto',
      height: '100vh',
      backgroundColor: '#f8fafc',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
        color: 'white',
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
      }}>
        <button 
          onClick={() => setShowMenu(!showMenu)}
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
          <h1 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>RideFlow</h1>
          <p style={{ fontSize: '12px', opacity: 0.8, margin: 0 }}>Premium Rideshare</p>
        </div>
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <User size={20} />
        </div>
      </div>

      {/* Map Container */}
      <div style={{ height: '45vh', position: 'relative' }}>
        <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
        
        {currentLocation && (
          <div style={{
            position: 'absolute',
            top: '16px',
            left: '16px',
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(10px)',
            padding: '8px 12px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: '600',
            color: '#1e293b',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
          }}>
            <MapPin size={14} color="#10b981" />
            Current Location
          </div>
        )}

        {currentStep === 'searching' && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(10px)',
            padding: '24px',
            borderRadius: '16px',
            textAlign: 'center',
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
          }}>
            <div style={{
              width: '48px',
              height: '48px',
              border: '3px solid #e2e8f0',
              borderTop: '3px solid #3b82f6',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 16px'
            }} />
            <div style={{ fontWeight: '600', color: '#1e293b', marginBottom: '4px' }}>
              Finding your driver...
            </div>
            <div style={{ fontSize: '14px', color: '#64748b' }}>
              This should take just a moment
            </div>
          </div>
        )}
      </div>

      {/* Bottom Panel */}
      <div style={{
        backgroundColor: 'white',
        borderTopLeftRadius: '24px',
        borderTopRightRadius: '24px',
        padding: '24px 20px 20px',
        height: '55vh',
        overflow: 'auto',
        boxShadow: '0 -4px 20px rgba(0,0,0,0.1)',
        position: 'relative'
      }}>
        {/* Handle */}
        <div style={{
          width: '40px',
          height: '4px',
          background: '#e2e8f0',
          borderRadius: '2px',
          margin: '0 auto -16px',
          position: 'absolute',
          top: '12px',
          left: '50%',
          transform: 'translateX(-50%)'
        }} />

        {currentStep === 'booking' && (
          <>
            {/* Destination Input */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ 
                display: 'block', 
                fontSize: '14px', 
                fontWeight: '600', 
                color: '#374151', 
                marginBottom: '8px' 
              }}>
                Where to?
              </label>
              <div style={{ position: 'relative' }}>
                <Search size={20} style={{
                  position: 'absolute',
                  left: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#9ca3af'
                }} />
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Enter destination address"
                  className="destination-input"
                  style={{
                    width: '100%',
                    padding: '16px 16px 16px 48px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    fontSize: '16px',
                    backgroundColor: '#f9fafb',
                    transition: 'all 0.2s',
                    outline: 'none'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
            </div>

            {/* Ride Options */}
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ 
                fontSize: '18px', 
                fontWeight: '700', 
                color: '#1f2937', 
                marginBottom: '16px' 
              }}>
                Choose your ride
              </h3>
              
              {rideOptions.map((option) => (
                <div
                  key={option.id}
                  onClick={() => setSelectedRide(option.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px',
                    border: `2px solid ${selectedRide === option.id ? '#3b82f6' : '#e5e7eb'}`,
                    borderRadius: '12px',
                    marginBottom: '12px',
                    cursor: 'pointer',
                    backgroundColor: selectedRide === option.id ? '#eff6ff' : 'white',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ 
                      fontSize: '32px',
                      filter: selectedRide === option.id ? 'brightness(1.1)' : 'brightness(0.9)'
                    }}>
                      {option.icon}
                    </div>
                    <div>
                      <div style={{ 
                        fontWeight: '600', 
                        color: '#1f2937',
                        fontSize: '16px',
                        marginBottom: '2px'
                      }}>
                        {option.name}
                      </div>
                      <div style={{ 
                        fontSize: '13px', 
                        color: '#6b7280' 
                      }}>
                        {option.description} • {option.eta} min
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ 
                      fontWeight: '700', 
                      color: '#1f2937',
                      fontSize: '18px'
                    }}>
                      {formatPrice(option.price)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Book Button */}
            <button
              onClick={handleBookRide}
              disabled={!destination.trim()}
              style={{
                width: '100%',
                background: destination.trim() 
                  ? 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' 
                  : '#d1d5db',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                padding: '16px',
                fontSize: '18px',
                fontWeight: '600',
                cursor: destination.trim() ? 'pointer' : 'not-allowed',
                transition: 'all 0.2s',
                boxShadow: destination.trim() ? '0 4px 12px rgba(59, 130, 246, 0.4)' : 'none'
              }}
            >
              Book {rideOptions.find(r => r.id === selectedRide)?.name}
            </button>
          </>
        )}

        {currentStep === 'matched' && rideData && (
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              fontSize: '36px'
            }}>
              ✓
            </div>
            
            <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1f2937', marginBottom: '8px' }}>
              Driver Found!
            </h2>
            
            <p style={{ color: '#6b7280', marginBottom: '24px' }}>
              {rideData.driver} is on the way
            </p>

            <div style={{
              background: '#f8fafc',
              borderRadius: '16px',
              padding: '20px',
              marginBottom: '24px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: '#e5e7eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px'
                }}>
                  👨‍💼
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '600', fontSize: '18px', color: '#1f2937' }}>
                    {rideData.driver}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                    <Star size={16} fill="#fbbf24" color="#fbbf24" />
                    <span style={{ fontWeight: '600', color: '#1f2937' }}>{rideData.rating}</span>
                  </div>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>
                    {rideData.vehicle} • {rideData.plate}
                  </div>
                </div>
              </div>

              <div style={{
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                padding: '12px 16px',
                borderRadius: '8px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '14px', opacity: 0.9 }}>Arriving in</div>
                <div style={{ fontSize: '32px', fontWeight: '700' }}>{rideData.eta} min</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <button style={{
                flex: 1,
                background: '#f1f5f9',
                color: '#475569',
                border: 'none',
                borderRadius: '12px',
                padding: '14px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}>
                <MessageCircle size={18} />
                Message
              </button>
              <button style={{
                flex: 1,
                background: '#f1f5f9',
                color: '#475569',
                border: 'none',
                borderRadius: '12px',
                padding: '14px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}>
                <Phone size={18} />
                Call
              </button>
            </div>

            <button
              onClick={() => setCurrentStep('booking')}
              style={{
                width: '100%',
                background: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                padding: '14px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Cancel Ride
            </button>
          </div>
        )}
      </div>

      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
}
