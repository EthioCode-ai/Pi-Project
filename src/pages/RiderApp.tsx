import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Clock, Phone, MessageCircle, Star, User, CreditCard, Menu, Search, Mic } from 'lucide-react';

declare global {
  interface Window {
    google: any;
    initMap: () => void;
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
    ApplePaySession: any;
    payments: any;
    Stripe: any;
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
  hasSurge?: boolean;
  surgeMultiplier?: number;
}

interface PaymentMethod {
  id: string;
  type: 'credit' | 'apple_pay' | 'google_pay' | 'paypal';
  name: string;
  details: string;
  icon: string;
  isDefault?: boolean;
}

interface Location {
  lat: number;
  lng: number;
}

interface LocationSuggestion {
  place_id: string;
  description: string;
  main_text: string;
  secondary_text: string;
}

export default function RiderApp() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [destination, setDestination] = useState<string>('');
  const [destinationCoords, setDestinationCoords] = useState<Location | null>(null);
  const [selectedRide, setSelectedRide] = useState<string>('standard');
  const [fareEstimate, setFareEstimate] = useState<any>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [autocompleteService, setAutocompleteService] = useState<any>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [activePanel, setActivePanel] = useState<'none' | 'trips' | 'places' | 'payments' | 'help' | 'settings'>('none');
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'requesting' | 'matched' | 'booked' | 'cancelled'>('idle');
  const [currentRide, setCurrentRide] = useState<any>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const [rideOptions, setRideOptions] = useState<RideOption[]>([
    { id: 'economy', name: 'Economy', description: 'Compact cars • Budget-friendly', icon: '🚗', price: 12.50, eta: 8, multiplier: 1.0, hasSurge: false, surgeMultiplier: 1.0 },
    { id: 'standard', name: 'Standard', description: 'Mid-size sedans • Comfortable', icon: '🚘', price: 14.50, eta: 5, multiplier: 1.2, hasSurge: false, surgeMultiplier: 1.0 },
    { id: 'xl', name: 'XL', description: 'SUVs & minivans • Up to 6 passengers', icon: '🚙', price: 18.75, eta: 10, multiplier: 1.5, hasSurge: false, surgeMultiplier: 1.0 },
    { id: 'premium', name: 'Premium', description: 'Luxury vehicles • Premium experience', icon: '🚕', price: 22.90, eta: 7, multiplier: 1.8, hasSurge: false, surgeMultiplier: 1.0 }
  ]);

  // Initialize app with error handling
  useEffect(() => {
    const initializeApp = async () => {
      try {
        await initializeGoogleMaps();
        loadPaymentMethods();
        getCurrentLocation();
      } catch (error) {
        console.error('App initialization error:', error);
        // Continue with fallback behavior
        setCurrentLocation({ lat: 36.3729, lng: -94.2088 });
        setPaymentMethods([
          { id: 'demo_1', name: 'Visa ****1234', details: 'Expires 12/25', icon: '💳', isDefault: true, type: 'credit' }
        ]);
        setSelectedPaymentMethod(paymentMethods[0]);
      }
    };

    initializeApp();
  }, []);

  const initializeGoogleMaps = async (): Promise<void> => {
    return new Promise((resolve) => {
      try {
        // Check if already loaded
        if (window.google && window.google.maps) {
          console.log('Google Maps already loaded');
          initializeMap();
          resolve();
          return;
        }

        // Use a demo/development key or skip maps entirely
        console.log('Google Maps not available - using fallback UI');
        setIsMapLoaded(false);
        resolve();

      } catch (error) {
        console.error('Google Maps initialization error:', error);
        setIsMapLoaded(false);
        resolve(); // Don't reject, just continue without maps
      }
    });
  };

  const initializeMap = () => {
    if (!mapRef.current || !window.google || !window.google.maps) {
      console.warn('Map initialization skipped - requirements not met');
      return;
    }

    try {
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        center: { lat: 36.3729, lng: -94.2088 },
        zoom: 12,
        mapTypeId: 'roadmap',
        disableDefaultUI: true,
        zoomControl: true,
        gestureHandling: 'cooperative',
      });

      setMap(mapInstance);
      setIsMapLoaded(true);
      console.log('Map initialized successfully');

      const autoCompleteService = new window.google.maps.places.AutocompleteService();
      setAutocompleteService(autoCompleteService);

    } catch (error) {
      console.error('Error initializing map:', error);
      setIsMapLoaded(false);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      console.log('Requesting location...');

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };

          console.log('Location obtained:', location);
          setCurrentLocation(location);

          if (map) {
            map.setCenter(location);
            map.setZoom(16);
          }
        },
        (error) => {
          console.error('Geolocation error:', error);
          // Use fallback location
          const fallbackLocation = { lat: 36.3729, lng: -94.2088 };
          setCurrentLocation(fallbackLocation);

          if (map) {
            map.setCenter(fallbackLocation);
          }
        }
      );
    } else {
      console.warn('Geolocation not supported');
      const fallbackLocation = { lat: 36.3729, lng: -94.2088 };
      setCurrentLocation(fallbackLocation);
    }
  };

  const loadPaymentMethods = () => {
    try {
      // Set demo payment methods
      const demoMethods = [
        { id: 'demo_1', name: 'Visa ****1234', details: 'Expires 12/25', icon: '💳', isDefault: true, type: 'credit' as const },
        { id: 'demo_2', name: 'Apple Pay', details: 'iPhone 15 Pro', icon: '🍎', isDefault: false, type: 'apple_pay' as const },
        { id: 'demo_3', name: 'Google Pay', details: 'Gmail Account', icon: '🔵', isDefault: false, type: 'google_pay' as const }
      ];

      setPaymentMethods(demoMethods);
      setSelectedPaymentMethod(demoMethods[0]);
      console.log('Payment methods loaded');
    } catch (error) {
      console.error('Error loading payment methods:', error);
    }
  };

  const handleDestinationInput = (value: string) => {
    setDestination(value);

    if (value.length > 2 && autocompleteService) {
      fetchSuggestions(value);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const fetchSuggestions = (input: string) => {
    if (!autocompleteService) return;

    const request = {
      input: input,
      componentRestrictions: { country: 'us' },
      types: ['geocode', 'establishment']
    };

    autocompleteService.getPlacePredictions(request, (predictions: any[], status: any) => {
      if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions) {
        const formattedSuggestions = predictions.map((prediction: any) => ({
          place_id: prediction.place_id,
          description: prediction.description,
          main_text: prediction.structured_formatting.main_text,
          secondary_text: prediction.structured_formatting.secondary_text || ''
        }));
        setSuggestions(formattedSuggestions);
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    });
  };

  const selectSuggestion = (suggestion: LocationSuggestion) => {
    setDestination(suggestion.description);
    setShowSuggestions(false);

    if (map) {
      const placesService = new window.google.maps.places.PlacesService(map);
      placesService.getDetails({ placeId: suggestion.place_id, fields: ['geometry', 'name', 'formatted_address'] }, (place: any, status: any) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && place.geometry) {
          const location = { lat: place.geometry.location.lat(), lng: place.geometry.location.lng() };
          setDestinationCoords(location);

          if (currentLocation) {
            calculateFareEstimate(currentLocation, location, selectedRide);
          }
        }
      });
    }
  };

  const calculateFareEstimate = (pickup: Location, destination: Location, rideType: string) => {
    try {
      const distance = calculateDistance(pickup.lat, pickup.lng, destination.lat, destination.lng);
      const distanceMiles = distance * 0.621371;
      const estimatedMinutes = Math.max(5, Math.round(distanceMiles / 0.5 + 3));

      const selectedOption = rideOptions.find(option => option.id === rideType);
      const baseFare = selectedOption?.multiplier ? 2.50 * selectedOption.multiplier : 2.50;

      const estimate = {
        baseFare: baseFare,
        distanceFare: distanceMiles * 1.25,
        timeFare: estimatedMinutes * 0.35,
        total: baseFare + (distanceMiles * 1.25) + (estimatedMinutes * 0.35),
        estimatedMinutes,
        distanceMiles
      };

      setFareEstimate(estimate);

      // Update ride options with calculated prices
      const updatedOptions = rideOptions.map((option) => ({
        ...option,
        price: Number((estimate.total * option.multiplier).toFixed(2))
      }));

      setRideOptions(updatedOptions);
    } catch (error) {
      console.error('Fare calculation error:', error);
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth's radius in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const deg2rad = (deg: number) => {
    return deg * (Math.PI / 180);
  };

  const bookRide = async () => {
    setBookingStatus('requesting');
    setIsProcessingPayment(true);

    try {
      if (!currentLocation || !destination.trim()) {
        throw new Error('Please set pickup and destination locations');
      }

      console.log('Booking ride...');

      // Simulate booking process
      await new Promise(resolve => setTimeout(resolve, 2000));

      const newRide = {
        id: `ride_${Date.now()}`,
        pickup: currentLocation,
        destination: destinationCoords,
        fare: rideOptions.find(r => r.id === selectedRide)?.price || 15.00,
        status: 'requested',
        requestedAt: new Date()
      };

      setCurrentRide(newRide);
      setBookingStatus('matched');

      showNotification('🚗 Ride requested successfully!', 'success');
    } catch (error) {
      console.error('Booking error:', error);
      showNotification('❌ Booking failed: ' + (error as Error).message, 'error');
      setBookingStatus('idle');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const colors = {
      success: '#10b981',
      error: '#ef4444',
      info: '#3b82f6'
    };

    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${colors[type]};
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 14px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      z-index: 10000;
      max-width: 300px;
    `;

    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
    }, 4000);
  };

  return (
    <div style={{ 
      maxWidth: '450px', 
      margin: '0 auto', 
      height: '100vh', 
      backgroundColor: '#f8fafc', 
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header */}
      <div style={{ 
        background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)', 
        color: 'white', 
        padding: '16px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        flexShrink: 0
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
          <h1 style={{ fontSize: '24px', fontWeight: '700', margin: 0 }}>π</h1>
          <p style={{ fontSize: '12px', opacity: 0.8, margin: 0, color: '#3b82f6' }}>Your VIP Ride</p>
        </div>
        <button 
          onClick={() => setShowProfile(!showProfile)}
          style={{ 
            width: '32px', 
            height: '32px', 
            borderRadius: '50%', 
            background: 'rgba(255,255,255,0.1)', 
            border: 'none',
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: 'white',
            cursor: 'pointer'
          }}
        >
          <User size={18} />
        </button>
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: '16px', overflow: 'auto' }}>
        {/* Where to Section */}
        <div style={{ 
          backgroundColor: 'white', 
          padding: '20px', 
          borderRadius: '16px', 
          marginBottom: '16px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Where to?</h2>
          <div style={{ position: 'relative' }}>
            <Search size={20} style={{ 
              position: 'absolute', 
              left: '12px', 
              top: '50%', 
              transform: 'translateY(-50%)', 
              color: '#9ca3af' 
            }} />
            <input
              type="text"
              value={destination}
              onChange={(e) => handleDestinationInput(e.target.value)}
              placeholder="Tell me where you'd like to go..."
              style={{
                width: '100%',
                padding: '12px 50px 12px 44px',
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                fontSize: '16px',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
            <Navigation 
              size={20} 
              style={{ 
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#10b981',
                cursor: 'pointer'
              }} 
              onClick={getCurrentLocation}
              title="Refresh My Location"
            />

            {/* Suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <div style={{ 
                position: 'absolute', 
                top: '100%', 
                left: '0', 
                right: '0', 
                backgroundColor: 'white', 
                border: '2px solid #e5e7eb', 
                borderTop: 'none',
                borderRadius: '0 0 12px 12px', 
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)', 
                zIndex: 10,
                maxHeight: '200px',
                overflowY: 'auto'
              }}>
                {suggestions.map((suggestion) => (
                  <div 
                    key={suggestion.place_id} 
                    onClick={() => selectSuggestion(suggestion)} 
                    style={{ 
                      padding: '12px', 
                      cursor: 'pointer', 
                      borderBottom: '1px solid #f3f4f6',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                  >
                    <MapPin size={16} color="#6b7280" />
                    <div>
                      <div style={{ fontWeight: '600', color: '#1f2937' }}>{suggestion.main_text}</div>
                      {suggestion.secondary_text && (
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>{suggestion.secondary_text}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Map */}
        <div style={{ 
          height: '300px', 
          backgroundColor: '#e5e7eb', 
          borderRadius: '16px', 
          marginBottom: '16px',
          overflow: 'hidden',
          position: 'relative'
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
              textAlign: 'center' 
            }}>
              <div>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>🗺️</div>
                <div>Map Loading...</div>
              </div>
            </div>
          )}
        </div>

        {/* Current Location Display */}
        {currentLocation && (
          <div style={{ 
            backgroundColor: 'white', 
            padding: '16px', 
            borderRadius: '16px', 
            marginBottom: '16px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '600', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>📍</span> Current Location
              </h3>
              <button
                onClick={getCurrentLocation}
                style={{
                  padding: '6px 12px',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                📍 Refresh
              </button>
            </div>

            <div style={{ 
              padding: '12px', 
              backgroundColor: '#f8fafc', 
              borderRadius: '8px',
              fontSize: '14px',
              color: '#6b7280',
              textAlign: 'center'
            }}>
              <div style={{ fontWeight: '600', color: '#374151', marginBottom: '4px' }}>
                Location Set
              </div>
              <div style={{ fontSize: '12px' }}>
                Lat: {currentLocation.lat.toFixed(6)}, Lng: {currentLocation.lng.toFixed(6)}
              </div>
            </div>
          </div>
        )}

        {/* Ride Options */}
        <div style={{ 
          backgroundColor: 'white', 
          padding: '20px', 
          borderRadius: '16px', 
          marginBottom: '16px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Choose your ride</h3>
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
                backgroundColor: selectedRide === option.id ? '#eff6ff' : 'white'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ 
                  width: '40px', 
                  height: '40px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  backgroundColor: '#f8fafc',
                  borderRadius: '8px',
                  fontSize: '24px'
                }}>
                  {option.icon}
                </div>
                <div>
                  <div style={{ fontWeight: '600', color: '#1f2937' }}>{option.name}</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>{option.description}</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>{option.eta} min away</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: '700', color: '#1f2937', fontSize: '16px' }}>
                  ${option.price.toFixed(2)}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Payment Method */}
        {selectedPaymentMethod && (
          <div 
            style={{ 
              backgroundColor: 'white', 
              padding: '16px', 
              borderRadius: '16px', 
              marginBottom: '16px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              cursor: 'pointer'
            }}
            onClick={() => setShowPaymentMethods(!showPaymentMethods)}
          >
            <span style={{ fontSize: '24px' }}>{selectedPaymentMethod.icon}</span>
            <div>
              <div style={{ fontWeight: '600' }}>{selectedPaymentMethod.name}</div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>{selectedPaymentMethod.details}</div>
            </div>
          </div>
        )}

        {/* Book Ride Button */}
        <button
          onClick={bookRide}
          disabled={bookingStatus === 'requesting' || isProcessingPayment || !destination.trim() || !currentLocation}
          style={{
            width: '100%',
            background: (destination.trim() && currentLocation) 
              ? 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' 
              : '#d1d5db',
            color: 'white',
            border: 'none',
            borderRadius: '16px',
            padding: '18px',
            fontSize: '18px',
            fontWeight: '700',
            cursor: (destination.trim() && currentLocation) ? 'pointer' : 'not-allowed',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginTop: '16px'
          }}
        >
          {isProcessingPayment || bookingStatus === 'requesting' ? (
            <>
              <div style={{
                width: '20px',
                height: '20px',
                border: '2px solid rgba(255,255,255,0.3)',
                borderTop: '2px solid white',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }} />
              {isProcessingPayment ? 'Processing...' : 'Finding Driver...'}
            </>
          ) : (
            `Book ${rideOptions.find(r => r.id === selectedRide)?.name || 'Ride'}`
          )}
        </button>
      </div>

      <style>
        {`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
}