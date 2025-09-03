import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Clock, Phone, MessageCircle, Star, User, CreditCard, Menu, Search, Mic } from 'lucide-react';

declare global {
  interface Window {
    google: any;
    initMap: () => void;
    initRiderMap: () => void;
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
  const [pickupMarker, setPickupMarker] = useState<any>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [autocompleteService, setAutocompleteService] = useState<any>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [activePanel, setActivePanel] = useState<'none' | 'trips' | 'places' | 'payments' | 'help' | 'settings' | 'add-place' | 'add-payment' | 'edit-profile' | 'booking' | 'tracking' | 'add-card' | 'add-wallet' | 'trip-complete' | 'surge' | 'menu' | 'profile'>('none');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [pickupLocation, setPickupLocation] = useState<Location | null>(null);
  const [destinationLocation, setDestinationLocation] = useState<Location | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<RideOption | null>(null);
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'requesting' | 'matched' | 'booked' | 'cancelled'>('idle');
  const [currentRide, setCurrentRide] = useState<any>(null);
  const [isLoadingPayments, setIsLoadingPayments] = useState(false);
  const [rideOptions, setRideOptions] = useState<RideOption[]>([]);
  const [userProfile, setUserProfile] = useState({
    firstName: 'Avi',
    lastName: 'Selassie',
    email: 'demo@rider.com',
    phone: '+1 (555) 123-4567',
    rating: 4.8,
    totalRides: 47,
    monthlySpending: 247
  });

  // Initialize defaults and load data
  useEffect(() => {
    console.log('🗺️ RiderApp initializing...');

    let isMounted = true;

    // Set default ride options immediately to prevent blank screen
    setRideOptions([
      { id: 'economy', name: 'Economy', description: 'Compact cars • Budget-friendly', icon: '🚗', price: 12.50, eta: 8, multiplier: 1.0, hasSurge: false, surgeMultiplier: 1.0 },
      { id: 'standard', name: 'Standard', description: 'Mid-size sedans • Comfortable', icon: '🚙', price: 14.50, eta: 5, multiplier: 1.2, hasSurge: false, surgeMultiplier: 1.0 },
      { id: 'xl', name: 'XL', description: 'SUVs & minivans • Up to 6 passengers', icon: '🚐', price: 18.75, eta: 10, multiplier: 1.5, hasSurge: false, surgeMultiplier: 1.0 },
      { id: 'premium', name: 'Premium', description: 'Luxury vehicles • Premium experience', icon: '🚕', price: 22.90, eta: 7, multiplier: 1.8, hasSurge: false, surgeMultiplier: 1.0 }
    ]);

    // Set default payment method immediately
    const defaultPayment = { 
      id: 'demo_1', 
      name: 'Visa ****1234', 
      details: 'Expires 12/25', 
      icon: '💳', 
      isDefault: true, 
      type: 'credit' as const 
    };
    setPaymentMethods([defaultPayment]);
    setSelectedPaymentMethod(defaultPayment);

    // Initialize map safely with error handling
    const initMaps = async () => {
      try {
        if (isMounted) {
          await initializeGoogleMaps();
        }
      } catch (error) {
        console.warn('Maps initialization failed:', error);
        if (isMounted) {
          setIsMapLoaded(true); // Show fallback
        }
      }
    };

    initMaps();

    // Load additional data asynchronously
    loadVehicleTypes().catch(console.warn);
    loadPaymentMethods().catch(console.warn);
    loadUserProfile().catch(console.warn);

    // Cleanup function
    return () => {
      isMounted = false;
      // Clean up global callback
      if (window.initRiderMap) {
        delete window.initRiderMap;
      }
    };
  }, []);

  // Set initial selected vehicle when ride options are available
  useEffect(() => {
    if (rideOptions.length > 0 && !selectedVehicle) {
      const defaultVehicle = rideOptions.find(option => option.id === selectedRide);
      if (defaultVehicle) {
        setSelectedVehicle(defaultVehicle);
        console.log('Initial vehicle selected:', defaultVehicle);
      }
    }
  }, [rideOptions, selectedRide, selectedVehicle]);

  const initializeGoogleMaps = async () => {
    try {
      // Check if Google Maps is already loaded
      if (window.google && window.google.maps) {
        console.log('🗺️ Google Maps API already loaded');
        initializeMap();
        return Promise.resolve(true);
      }

      // Remove any broken scripts first
      const existingScripts = document.querySelectorAll('script[src*="maps.googleapis.com"]');
      existingScripts.forEach(script => {
        if (script.src.includes('undefined') || script.src.includes('YOUR_GOOGLE_MAPS_API_KEY')) {
          script.remove();
        }
      });

      // Get API key from environment or use demo key
      let apiKey = process.env.GMAPS_KEY || import.meta.env.VITE_GMAPS_KEY;

      // If no key found, try to get from server
      if (!apiKey || apiKey === 'YOUR_GOOGLE_MAPS_API_KEY') {
        try {
          const response = await fetch('/api/config/maps-key');
          if (response.ok) {
            const data = await response.json();
            apiKey = data.key;
          }
        } catch (error) {
          console.warn('⚠️ Could not fetch API key from server');
        }
      }

      if (!apiKey || apiKey === 'YOUR_GOOGLE_MAPS_API_KEY') {
        console.warn('⚠️ Google Maps API key not configured');
        setIsMapLoaded(true); // Show fallback map
        return Promise.resolve(false);
      }

      console.log('🗺️ Loading Google Maps API with key:', apiKey.substring(0, 10) + '...');

      // Create script element with proper async loading
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry&callback=initRiderMap`;
      script.async = true;
      script.defer = true;

      // Set up global callback
      window.initRiderMap = () => {
        console.log('✅ Google Maps API loaded via callback');
        if (window.google && window.google.maps) {
          initializeMap();
        } else {
          console.warn('⚠️ Google Maps API callback fired but not available');
          setIsMapLoaded(true);
        }
      };

      // Use Promise-based loading with timeout
      return new Promise((resolve) => {
        script.onload = () => {
          console.log('✅ Google Maps script loaded');
          // Callback will handle actual initialization
          resolve(true);
        };

        script.onerror = (error) => {
          console.warn('⚠️ Failed to load Google Maps API:', error);
          setIsMapLoaded(true);
          resolve(false);
        };

        document.head.appendChild(script);

        // Timeout fallback
        setTimeout(() => {
          if (!window.google || !window.google.maps) {
            console.warn('⚠️ Google Maps loading timeout');
            setIsMapLoaded(true);
            resolve(false);
          }
        }, 15000);
      });
    } catch (error) {
      console.error('❌ Google Maps initialization error:', error);
      setIsMapLoaded(true); // Show fallback
      return Promise.resolve(false);
    }
  };

  const initializeMap = () => {
    try {
      if (!mapRef.current || !window.google || !window.google.maps) {
        console.error('Map container or Google Maps API not available');
        return;
      }

      const mapInstance = new window.google.maps.Map(mapRef.current, {
        center: { lat: 36.3729, lng: -94.2088 }, // Bentonville, AR default
        zoom: 15,
        mapTypeId: 'roadmap',
        disableDefaultUI: true,
        zoomControl: true,
        gestureHandling: 'cooperative',
      });

      setMap(mapInstance);
      setIsMapLoaded(true);
      console.log('✅ Map initialized');

      const autoCompleteService = new window.google.maps.places.AutocompleteService();
      setAutocompleteService(autoCompleteService);

      getCurrentLocation(mapInstance);
    } catch (error) {
      console.error('❌ Error initializing map:', error);
      setIsMapLoaded(false);
    }
  };

  const getCurrentLocation = (mapInstance?: any) => {
    if (navigator.geolocation) {
      console.log('📍 Requesting location...');

      const options = {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      };

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };

          console.log('✅ Location obtained:', location);
          setCurrentLocation(location);
          setPickupLocation(location);

          if (mapInstance) {
            mapInstance.setCenter(location);
            mapInstance.setZoom(16);
            addCurrentLocationMarker(mapInstance, location);
          }
        },
        (error) => {
          console.warn('⚠️ Geolocation error:', error);
          // Use default location
          const fallbackLocation = { lat: 36.3729, lng: -94.2088 };
          setCurrentLocation(fallbackLocation);
          setPickupLocation(fallbackLocation);
          if (mapInstance) {
            mapInstance.setCenter(fallbackLocation);
            addCurrentLocationMarker(mapInstance, fallbackLocation);
          }
        },
        options
      );
    } else {
      console.warn('❌ Geolocation not supported');
      const fallbackLocation = { lat: 36.3729, lng: -94.2088 };
      setCurrentLocation(fallbackLocation);
      setPickupLocation(fallbackLocation);
      if (map) {
        map.setCenter(fallbackLocation);
        addCurrentLocationMarker(map, fallbackLocation);
      }
    }
  };

  const addCurrentLocationMarker = (mapInstance: any, location: Location) => {
    try {
      if (!window.google || !window.google.maps) return;

      // Remove existing pickup marker if it exists
      if (pickupMarker) {
        pickupMarker.setMap(null);
      }

      const marker = new window.google.maps.Marker({
        position: location,
        map: mapInstance,
        draggable: true,
        title: 'Drag to adjust pickup location',
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="20" height="24" viewBox="0 0 20 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M10 0C4.477 0 0 4.477 0 10c0 10 10 14 10 14s10-4 10-14C20 4.477 15.523 0 10 0z" fill="#ef4444"/>
              <circle cx="10" cy="10" r="4" fill="white"/>
              <circle cx="10" cy="10" r="2" fill="#ef4444"/>
            </svg>
          `),
          scaledSize: new window.google.maps.Size(20, 24),
          anchor: new window.google.maps.Point(10, 24)
        }
      });

      setPickupMarker(marker);
    } catch (error) {
      console.error('❌ Error adding marker:', error);
    }
  };

  const loadVehicleTypes = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch('/api/settings/vehicle-types', {
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.vehicleTypes) {
          const formattedOptions = data.vehicleTypes.map((vt: any) => ({
            id: vt.id,
            name: vt.name,
            description: vt.description,
            icon: vt.icon,
            price: vt.baseFare,
            eta: 5 + Math.floor(Math.random() * 10),
            multiplier: vt.baseFare / 2.50,
            hasSurge: false,
            surgeMultiplier: 1.0
          }));
          setRideOptions(formattedOptions);
          console.log('✅ Loaded vehicle types from API');
        }
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        console.warn('⚠️ Vehicle types API timeout');
      } else {
        console.warn('⚠️ Vehicle types API error:', error);
      }
      // Default options are already set in useEffect
    }
  };

  const loadPaymentMethods = async () => {
    try {
      setIsLoadingPayments(true);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch('/api/users/550e8400-e29b-41d4-a716-446655440000/payment-methods', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken') || 'demo-rider-token'}`
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        if (data.paymentMethods) {
          setPaymentMethods(data.paymentMethods);
          const defaultMethod = data.paymentMethods.find((m: any) => m.isDefault);
          if (defaultMethod) {
            setSelectedPaymentMethod(defaultMethod);
          }
          console.log('✅ Payment methods loaded from API');
        }
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        console.warn('⚠️ Payment methods API timeout');
      } else {
        console.warn('⚠️ Payment methods API error:', error);
      }
      // Default payment method is already set in useEffect
    } finally {
      setIsLoadingPayments(false);
    }
  };

  const loadUserProfile = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch('/api/users/profile', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken') || 'demo-rider-token'}`
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const profileData = await response.json();
        setUserProfile(prev => ({
          ...prev,
          firstName: profileData.firstName || 'Avi',
          lastName: profileData.lastName || 'Selassie',
          email: profileData.email || 'demo@rider.com',
          phone: profileData.phone || '+1 (555) 123-4567',
          rating: profileData.rating || 4.8,
          totalRides: profileData.totalRides || 47,
          monthlySpending: profileData.monthlySpending || 247
        }));
        console.log('✅ User profile loaded');
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        console.warn('⚠️ User profile API timeout');
      } else {
        console.warn('⚠️ User profile API error:', error);
      }
      // Default profile is already set
    }
  };

  const handleDestinationInput = (value: string) => {
    setDestination(value);

    if (value.length > 2 && autocompleteService) {
      const request = {
        input: value,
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
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  // Show loading only for a maximum of 8 seconds, then show app regardless
  const [showAppTimeout, setShowAppTimeout] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowAppTimeout(true);
      setIsMapLoaded(true);
    }, 8000);

    return () => clearTimeout(timer);
  }, []);

  if (!isMapLoaded && !map && !showAppTimeout) {
    return (
      <div style={{ 
        maxWidth: '450px', 
        margin: '0 auto', 
        height: '100vh', 
        backgroundColor: '#f8fafc', 
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column'
      }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🗺️</div>
        <div style={{ fontSize: '18px', fontWeight: '600', color: '#374151' }}>Loading Rider App...</div>
        <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '8px' }}>Initializing map and services</div>
      </div>
    );
  }

  return (
    <>
      <style>
        {`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
          @keyframes slideIn {
            from { transform: translateX(-100%); }
            to { transform: translateX(0); }
          }
        `}
      </style>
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
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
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
              onClick={() => getCurrentLocation(map)}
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
                    onClick={() => {
                      setDestination(suggestion.description);
                      setShowSuggestions(false);
                    }}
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
          position: 'relative',
          border: '2px solid #d1d5db'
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
              textAlign: 'center',
              flexDirection: 'column',
              padding: '20px'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🗺️</div>
              <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>Map Loading...</div>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>Connecting to Google Maps</div>

              {/* Fallback map placeholder */}
              <div style={{ 
                marginTop: '20px',
                padding: '12px',
                backgroundColor: 'rgba(255,255,255,0.1)',
                borderRadius: '8px',
                fontSize: '12px'
              }}>
                <div>📍 Current: Bentonville, AR</div>
                <div>🎯 Ready to navigate</div>
              </div>
            </div>
          )}

          {/* Show error message if map fails to load after timeout */}
          {isMapLoaded && !map && (
            <div style={{ 
              position: 'absolute', 
              top: 0, 
              left: 0, 
              right: 0, 
              bottom: 0, 
              background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              color: '#374151', 
              textAlign: 'center',
              flexDirection: 'column',
              padding: '20px'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🗺️</div>
              <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Map Unavailable</div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Using location services only</div>
            </div>
          )}
        </div>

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
              onClick={() => {
                setSelectedRide(option.id);
                setSelectedVehicle(option);
              }}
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
                  border: '1px solid #e2e8f0'
                }}>
                  <span style={{ fontSize: '24px' }}>{option.icon}</span>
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
          >
            <span style={{ fontSize: '24px' }}>{selectedPaymentMethod.icon}</span>
            <div>
              <div style={{ fontWeight: '600' }}>{selectedPaymentMethod.name}</div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>{selectedPaymentMethod.details}</div>
            </div>
          </div>
        )}

        {/* Surge Pricing Alert */}
        {rideOptions.some(option => option.hasSurge && option.surgeMultiplier && option.surgeMultiplier > 1.0) && (
          <div style={{ 
            backgroundColor: '#fef3c7', 
            padding: '16px', 
            borderRadius: '16px', 
            marginBottom: '16px',
            border: '2px solid #f59e0b',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <span style={{ fontSize: '24px' }}>⚡</span>
            <div>
              <div style={{ fontWeight: '600', color: '#92400e', fontSize: '14px' }}>Surge Pricing Active</div>
              <div style={{ fontSize: '12px', color: '#78350f' }}>
                High demand in your area - prices are {rideOptions.find(o => o.hasSurge)?.surgeMultiplier?.toFixed(1)}x higher
              </div>
            </div>
          </div>
        )}

        {/* Book Ride Button */}
        <button
          onClick={(e) => {
            try {
              e.preventDefault();
              console.log('Book ride clicked');
              if (!destination || destination.trim() === '') {
                alert('Please enter a destination first');
                return;
              }
              setActivePanel('booking');
            } catch (error) {
              console.error('❌ Error handling book ride click:', error);
            }
          }}
          disabled={!destination || destination.trim() === ''}
          style={{
            width: '100%',
            padding: '16px',
            backgroundColor: (!destination || destination.trim() === '') ? '#9ca3af' : '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: (!destination || destination.trim() === '') ? 'not-allowed' : 'pointer',
            marginBottom: '16px',
            opacity: (!destination || destination.trim() === '') ? 0.6 : 1,
            transition: 'all 0.2s ease'
          }}
        >
          Request {selectedVehicle?.name || 'Ride'}
        </button>
      </div>

      {/* Side Menu Overlay */}
      {showMenu && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 1000,
          display: 'flex'
        }} onClick={() => setShowMenu(false)}>
          <div style={{
            width: '280px',
            backgroundColor: 'white',
            height: '100%',
            padding: '0',
            boxShadow: '2px 0 10px rgba(0,0,0,0.1)'
          }} onClick={(e) => e.stopPropagation()}>
            {/* Menu Header */}
            <div style={{
              background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
              color: 'white',
              padding: '24px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px',
                fontWeight: '700'
              }}>
                {userProfile.firstName.charAt(0)}
              </div>
              <div>
                <div style={{ fontWeight: '600', fontSize: '16px' }}>
                  {userProfile.firstName} {userProfile.lastName}
                </div>
                <div style={{ fontSize: '12px', opacity: 0.8 }}>
                  ⭐ {userProfile.rating} • {userProfile.totalRides} trips
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div style={{ padding: '20px 0' }}>
              {[
                { icon: '🚗', label: 'Your Trips', action: () => setActivePanel('trips') },
                { icon: '📍', label: 'Saved Places', action: () => setActivePanel('places') },
                { icon: '💳', label: 'Payment', action: () => setActivePanel('payments') },
                { icon: '⚡', label: 'Surge Areas', action: () => setActivePanel('surge') },
                { icon: '🎁', label: 'Promotions', action: () => alert('Promotions coming soon!') },
                { icon: '⚙️', label: 'Settings', action: () => setActivePanel('settings') },
                { icon: '❓', label: 'Help', action: () => setActivePanel('help') },
              ].map((item, index) => (
                <div key={index}
                  onClick={() => {
                    item.action();
                    setShowMenu(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    padding: '16px 20px',
                    cursor: 'pointer',
                    borderBottom: '1px solid #f1f5f9',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                >
                  <span style={{ fontSize: '20px' }}>{item.icon}</span>
                  {item.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Profile Panel */}
      {showProfile && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 1000,
          display: 'flex',
          justifyContent: 'flex-end'
        }} onClick={() => setShowProfile(false)}>
          <div style={{
            width: '300px',
            backgroundColor: 'white',
            height: '100%',
            padding: '0',
            boxShadow: '-2px 0 10px rgba(0,0,0,0.1)'
          }} onClick={(e) => e.stopPropagation()}>
            {/* Profile Header */}
            <div style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              color: 'white',
              padding: '24px 20px',
              textAlign: 'center'
            }}>
              <div style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
                fontWeight: '700',
                margin: '0 auto 16px'
              }}>
                {userProfile.firstName.charAt(0)}
              </div>
              <div style={{ fontWeight: '600', fontSize: '18px', marginBottom: '4px' }}>
                {userProfile.firstName} {userProfile.lastName}
              </div>
              <div style={{ fontSize: '14px', opacity: 0.9 }}>
                ⭐ {userProfile.rating} rating
              </div>
            </div>

            {/* Profile Stats */}
            <div style={{ padding: '20px' }}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr', 
                gap: '16px',
                marginBottom: '24px'
              }}>
                <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px' }}>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>
                    {userProfile.totalRides}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Total Trips</div>
                </div>
                <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px' }}>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>
                    ${userProfile.monthlySpending}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>This Month</div>
                </div>
              </div>

              {/* Profile Actions */}
              {[
                { icon: '✏️', label: 'Edit Profile', action: () => setActivePanel('edit-profile') },
                { icon: '💳', label: 'Payment Methods', action: () => setActivePanel('payments') },
                { icon: '🎁', label: 'Referral Code', action: () => alert('Referral: RIDE123') },
                { icon: '🔔', label: 'Notifications', action: () => setActivePanel('settings') },
              ].map((item, index) => (
                <div key={index}
                  onClick={() => {
                    item.action();
                    setShowProfile(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    padding: '16px',
                    cursor: 'pointer',
                    borderRadius: '8px',
                    marginBottom: '8px',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                >
                  <span style={{ fontSize: '20px' }}>{item.icon}</span>
                  {item.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Surge Areas Panel */}
      {activePanel === 'surge' && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }} onClick={() => setActivePanel('none')}>
          <div style={{
            width: '90%',
            maxWidth: '400px',
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '24px',
            maxHeight: '80vh',
            overflow: 'auto'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', margin: 0 }}>⚡ Surge Areas</h3>
              <button 
                onClick={() => setActivePanel('none')}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            {/* Mock surge data */}
            {[
              { area: 'Downtown', multiplier: 1.8, color: '#f59e0b' },
              { area: 'Airport', multiplier: 2.2, color: '#ef4444' },
              { area: 'University District', multiplier: 1.5, color: '#10b981' },
              { area: 'Business Center', multiplier: 1.3, color: '#10b981' }
            ].map((surge, index) => (
              <div key={index} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                marginBottom: '12px',
                border: `2px solid ${surge.color}20`
              }}>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '16px' }}>{surge.area}</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Higher demand</div>
                </div>
                <div style={{
                  padding: '8px 12px',
                  backgroundColor: surge.color,
                  color: 'white',
                  borderRadius: '8px',
                  fontWeight: '700'
                }}>
                  {surge.multiplier}x
                </div>
              </div>
            ))}

            <div style={{
              padding: '16px',
              backgroundColor: '#eff6ff',
              borderRadius: '12px',
              border: '2px solid #3b82f6',
              marginTop: '16px'
            }}>
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e40af', marginBottom: '8px' }}>
                💡 Surge Pricing Info
              </div>
              <div style={{ fontSize: '12px', color: '#1e40af' }}>
                Prices increase during high demand to encourage more drivers to the area. You'll always see the upfront price before booking.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Booking Status Panel */}
      {activePanel === 'booking' && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }} onClick={() => setActivePanel('none')}>
          <div style={{
            width: '90%',
            maxWidth: '400px',
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '24px',
            textAlign: 'center'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🚗</div>
            <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '12px' }}>Finding Your Driver</h3>
            <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '20px' }}>
              We're connecting you with a nearby {selectedVehicle?.name} driver...
            </p>

            <div style={{
              width: '100%',
              height: '4px',
              backgroundColor: '#e5e7eb',
              borderRadius: '2px',
              overflow: 'hidden',
              marginBottom: '20px'
            }}>
              <div style={{
                width: '60%',
                height: '100%',
                backgroundColor: '#3b82f6',
                borderRadius: '2px',
                animation: 'pulse 2s infinite'
              }} />
            </div>

            <button
              onClick={() => setActivePanel('none')}
              style={{
                padding: '12px 24px',
                backgroundColor: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Cancel Request
            </button>
          </div>
        </div>
      )}
      </div>
    </>
  );
}