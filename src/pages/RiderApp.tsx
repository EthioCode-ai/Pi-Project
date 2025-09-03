
import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Clock, Phone, MessageCircle, Star, User, CreditCard, Menu, Search, Mic, Eye, EyeOff, Settings, History, Heart, X } from 'lucide-react';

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
  const [activePanel, setActivePanel] = useState<'none' | 'trips' | 'places' | 'payments' | 'help' | 'settings' | 'surge'>('none');
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'requesting' | 'matched' | 'booked' | 'cancelled'>('idle');
  const [currentRide, setCurrentRide] = useState<any>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [surgeMultiplier, setSurgeMultiplier] = useState(1.0);
  const [showSurgeInfo, setShowSurgeInfo] = useState(false);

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
        detectSurge();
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

  // Add current location marker when both map and location are ready
  useEffect(() => {
    if (map && currentLocation && isMapLoaded) {
      addCurrentLocationMarker();
    }
  }, [map, currentLocation, isMapLoaded]);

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

        // Fallback to demo mode
        console.log('Google Maps not available - using demo mode');
        setIsMapLoaded(true);
        setCurrentLocation({ lat: 36.3729, lng: -94.2088 });
        resolve();

      } catch (error) {
        console.error('Google Maps initialization error:', error);
        setIsMapLoaded(true);
        resolve();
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

      // Add current location marker if location is available
      if (currentLocation) {
        addCurrentLocationMarker(mapInstance);
      }

    } catch (error) {
      console.error('Error initializing map:', error);
      setIsMapLoaded(true);
    }
  };

  const addCurrentLocationMarker = (mapInstance?: any) => {
    const mapToUse = mapInstance || map;
    if (!mapToUse || !currentLocation || !window.google) return;

    try {
      // Create red pickup location pin
      new window.google.maps.Marker({
        position: currentLocation,
        map: mapToUse,
        title: 'Your Pickup Location',
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 0C7.2 0 0 7.2 0 16c0 16 16 24 16 24s16-8 16-24c0-8.8-7.2-16-16-16z" fill="#ef4444"/>
              <circle cx="16" cy="16" r="6" fill="white"/>
              <circle cx="16" cy="16" r="3" fill="#ef4444"/>
            </svg>
          `),
          scaledSize: new window.google.maps.Size(32, 40),
          anchor: new window.google.maps.Point(16, 40)
        },
        animation: window.google.maps.Animation.DROP,
        draggable: false,
        zIndex: 1000
      });

      console.log('Current location marker added');
    } catch (error) {
      console.error('Error adding current location marker:', error);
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
            addCurrentLocationMarker();
          }
        },
        (error) => {
          console.error('Geolocation error:', error);
          // Use fallback location
          const fallbackLocation = { lat: 36.3729, lng: -94.2088 };
          setCurrentLocation(fallbackLocation);

          if (map) {
            map.setCenter(fallbackLocation);
            addCurrentLocationMarker();
          }
        }
      );
    } else {
      console.warn('Geolocation not supported');
      const fallbackLocation = { lat: 36.3729, lng: -94.2088 };
      setCurrentLocation(fallbackLocation);
      if (map) {
        addCurrentLocationMarker();
      }
    }
  };

  const loadPaymentMethods = () => {
    try {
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

  const detectSurge = () => {
    // Simulate surge detection
    const currentHour = new Date().getHours();
    const isRushHour = (currentHour >= 7 && currentHour <= 9) || (currentHour >= 17 && currentHour <= 19);
    const randomSurge = Math.random() > 0.7;
    
    if (isRushHour || randomSurge) {
      const multiplier = 1.2 + Math.random() * 0.8; // 1.2x to 2.0x
      setSurgeMultiplier(multiplier);
      setShowSurgeInfo(true);
      
      // Update ride options with surge pricing
      setRideOptions(prev => prev.map(option => ({
        ...option,
        hasSurge: true,
        surgeMultiplier: multiplier,
        price: Number((option.price * multiplier).toFixed(2))
      })));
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
    if (!autocompleteService) {
      // Demo suggestions when Google Maps not available
      const demoSuggestions = [
        { place_id: '1', description: 'Starbucks Coffee - Main St', main_text: 'Starbucks Coffee', secondary_text: 'Main St' },
        { place_id: '2', description: 'Walmart Supercenter - Pleasant St', main_text: 'Walmart Supercenter', secondary_text: 'Pleasant St' },
        { place_id: '3', description: 'Airport Terminal - Highway 71', main_text: 'Airport Terminal', secondary_text: 'Highway 71' }
      ].filter(s => s.description.toLowerCase().includes(input.toLowerCase()));
      
      setSuggestions(demoSuggestions);
      setShowSuggestions(demoSuggestions.length > 0);
      return;
    }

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

    // Demo location coords
    const demoCoords = { lat: 36.3729 + Math.random() * 0.01, lng: -94.2088 + Math.random() * 0.01 };
    setDestinationCoords(demoCoords);

    if (currentLocation) {
      calculateFareEstimate(currentLocation, demoCoords, selectedRide);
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
        price: Number((estimate.total * option.multiplier * (option.hasSurge ? option.surgeMultiplier || 1 : 1)).toFixed(2))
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

  const startVoiceSearch = () => {
    setIsListening(true);
    
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      
      recognition.onstart = () => {
        setIsListening(true);
        showNotification('🎤 Listening... Say your destination', 'info');
      };
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setDestination(transcript);
        handleDestinationInput(transcript);
        setIsListening(false);
        showNotification(`📍 Searching for: ${transcript}`, 'success');
      };
      
      recognition.onerror = () => {
        setIsListening(false);
        showNotification('❌ Voice search failed. Please try again.', 'error');
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
      
      recognition.start();
    } else {
      setIsListening(false);
      showNotification('🎤 Voice search not supported in this browser', 'error');
    }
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

  const togglePanel = (panel: typeof activePanel) => {
    setActivePanel(activePanel === panel ? 'none' : panel);
    setShowMenu(false);
    setShowProfile(false);
  };

  return (
    <div style={{ 
      maxWidth: '450px', 
      margin: '0 auto', 
      height: '100vh', 
      backgroundColor: '#f8fafc', 
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative'
    }}>
      {/* Header */}
      <div style={{ 
        background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)', 
        color: 'white', 
        padding: '16px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        flexShrink: 0,
        position: 'relative',
        zIndex: 1000
      }}>
        <button 
          onClick={() => setShowMenu(!showMenu)}
          style={{ 
            background: 'rgba(255,255,255,0.1)', 
            border: 'none', 
            borderRadius: '8px', 
            padding: '8px', 
            color: 'white', 
            cursor: 'pointer',
            transition: 'all 0.2s'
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
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          <User size={18} />
        </button>
      </div>

      {/* Slide-out Menu */}
      {showMenu && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 2000
        }} onClick={() => setShowMenu(false)}>
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '280px',
            height: '100vh',
            backgroundColor: 'white',
            boxShadow: '2px 0 10px rgba(0,0,0,0.3)',
            zIndex: 2001,
            padding: '20px',
            transform: showMenu ? 'translateX(0)' : 'translateX(-100%)',
            transition: 'transform 0.3s ease'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ marginBottom: '30px', textAlign: 'center' }}>
              <h2 style={{ fontSize: '24px', fontWeight: '700', margin: 0, color: '#1e293b' }}>π Menu</h2>
              <p style={{ fontSize: '14px', color: '#64748b', margin: '4px 0 0 0' }}>Navigate your ride experience</p>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button onClick={() => togglePanel('trips')} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '16px',
                backgroundColor: activePanel === 'trips' ? '#eff6ff' : 'transparent',
                border: 'none',
                borderRadius: '12px',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '500',
                color: activePanel === 'trips' ? '#3b82f6' : '#374151',
                transition: 'all 0.2s'
              }}>
                <History size={20} />
                Your Trips
              </button>
              
              <button onClick={() => togglePanel('payments')} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '16px',
                backgroundColor: activePanel === 'payments' ? '#eff6ff' : 'transparent',
                border: 'none',
                borderRadius: '12px',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '500',
                color: activePanel === 'payments' ? '#3b82f6' : '#374151',
                transition: 'all 0.2s'
              }}>
                <CreditCard size={20} />
                Payment Methods
              </button>
              
              <button onClick={() => togglePanel('surge')} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '16px',
                backgroundColor: activePanel === 'surge' ? '#eff6ff' : 'transparent',
                border: 'none',
                borderRadius: '12px',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '500',
                color: activePanel === 'surge' ? '#3b82f6' : '#374151',
                transition: 'all 0.2s'
              }}>
                <MapPin size={20} />
                Surge Areas
              </button>
              
              <button onClick={() => togglePanel('places')} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '16px',
                backgroundColor: activePanel === 'places' ? '#eff6ff' : 'transparent',
                border: 'none',
                borderRadius: '12px',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '500',
                color: activePanel === 'places' ? '#3b82f6' : '#374151',
                transition: 'all 0.2s'
              }}>
                <Heart size={20} />
                Saved Places
              </button>
              
              <button onClick={() => togglePanel('settings')} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '16px',
                backgroundColor: activePanel === 'settings' ? '#eff6ff' : 'transparent',
                border: 'none',
                borderRadius: '12px',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '500',
                color: activePanel === 'settings' ? '#3b82f6' : '#374151',
                transition: 'all 0.2s'
              }}>
                <Settings size={20} />
                Settings
              </button>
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
          zIndex: 2000
        }} onClick={() => setShowProfile(false)}>
          <div style={{
            position: 'fixed',
            top: 0,
            right: 0,
            width: '280px',
            height: '100vh',
            backgroundColor: 'white',
            boxShadow: '-2px 0 10px rgba(0,0,0,0.3)',
            zIndex: 2001,
            padding: '20px',
            transform: showProfile ? 'translateX(0)' : 'translateX(100%)',
            transition: 'transform 0.3s ease'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ marginBottom: '30px', textAlign: 'center' }}>
              <div style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                backgroundColor: '#3b82f6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
                color: 'white',
                margin: '0 auto 16px'
              }}>
                👤
              </div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', margin: 0, color: '#1e293b' }}>John Rider</h2>
              <p style={{ fontSize: '14px', color: '#64748b', margin: '4px 0 0 0' }}>⭐ 4.8 • Gold Member</p>
            </div>
            
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(3, 1fr)', 
              gap: '16px',
              marginBottom: '30px'
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>24</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>Total Rides</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>$247</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>This Month</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>4.8</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>Rating</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div style={{ flex: 1, padding: '16px', overflow: 'auto' }}>
        {/* Surge Pricing Info */}
        {showSurgeInfo && (
          <div style={{ 
            backgroundColor: '#fef3c7', 
            padding: '12px', 
            borderRadius: '12px', 
            marginBottom: '16px',
            border: '1px solid #f59e0b',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <span style={{ fontSize: '20px' }}>🔥</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: '600', color: '#92400e' }}>
                Surge Pricing Active
              </div>
              <div style={{ fontSize: '14px', color: '#b45309' }}>
                {surgeMultiplier.toFixed(1)}x pricing due to high demand
              </div>
            </div>
            <button
              onClick={() => setShowSurgeInfo(false)}
              style={{
                background: 'none',
                border: 'none',
                color: '#92400e',
                cursor: 'pointer',
                padding: '4px'
              }}
            >
              <X size={16} />
            </button>
          </div>
        )}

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
                padding: '12px 80px 12px 44px',
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                fontSize: '16px',
                outline: 'none',
                transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
            
            <button
              onClick={startVoiceSearch}
              disabled={isListening}
              style={{
                position: 'absolute',
                right: '44px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: isListening ? '#ef4444' : '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <Mic size={16} />
            </button>
            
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
                      gap: '12px',
                      transition: 'background-color 0.2s'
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
                  cursor: 'pointer',
                  transition: 'background-color 0.2s'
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
                backgroundColor: selectedRide === option.id ? '#eff6ff' : 'white',
                transition: 'all 0.2s'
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
                  <div style={{ fontWeight: '600', color: '#1f2937', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {option.name}
                    {option.hasSurge && (
                      <span style={{ 
                        fontSize: '10px', 
                        backgroundColor: '#f59e0b', 
                        color: 'white', 
                        padding: '2px 6px', 
                        borderRadius: '4px',
                        fontWeight: '600'
                      }}>
                        {option.surgeMultiplier?.toFixed(1)}x
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>{option.description}</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>{option.eta} min away</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: '700', color: '#1f2937', fontSize: '16px' }}>
                  ${option.price.toFixed(2)}
                </div>
                {option.hasSurge && (
                  <div style={{ fontSize: '10px', color: '#f59e0b', fontWeight: '500' }}>
                    Surge pricing
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Surge Pricing Info */}
        {surgeMultiplier > 1.0 && (
          <div style={{ 
            backgroundColor: 'white', 
            padding: '16px', 
            borderRadius: '16px', 
            marginBottom: '16px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
            border: '2px solid #f59e0b'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <span style={{ fontSize: '24px' }}>🔥</span>
              <div>
                <div style={{ fontWeight: '600', color: '#92400e' }}>Surge Pricing Info</div>
                <div style={{ fontSize: '14px', color: '#b45309' }}>Higher demand in your area</div>
              </div>
            </div>
            
            <div style={{ 
              backgroundColor: '#fef3c7', 
              padding: '12px', 
              borderRadius: '8px',
              marginBottom: '12px'
            }}>
              <div style={{ fontSize: '14px', color: '#92400e', marginBottom: '8px' }}>
                <strong>Current Surge Level: {surgeMultiplier.toFixed(1)}x</strong>
              </div>
              <div style={{ fontSize: '12px', color: '#b45309' }}>
                Base Rate (Economy): $2.50 → ${(2.50 * surgeMultiplier).toFixed(2)}
              </div>
              <div style={{ fontSize: '12px', color: '#b45309' }}>
                Distance: $1.25/mi → ${(1.25 * surgeMultiplier).toFixed(2)}/mi
              </div>
              <div style={{ fontSize: '12px', color: '#b45309' }}>
                Time: $0.35/min → ${(0.35 * surgeMultiplier).toFixed(2)}/min
              </div>
            </div>
            
            <div style={{ fontSize: '12px', color: '#6b7280', textAlign: 'center' }}>
              Surge pricing helps ensure more drivers are available when demand is high
            </div>
          </div>
        )}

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
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onClick={() => setShowPaymentMethods(!showPaymentMethods)}
          >
            <span style={{ fontSize: '24px' }}>{selectedPaymentMethod.icon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: '600' }}>{selectedPaymentMethod.name}</div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>{selectedPaymentMethod.details}</div>
            </div>
            <div style={{ color: '#3b82f6', fontSize: '12px', fontWeight: '600' }}>Change</div>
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
            marginTop: '16px',
            transition: 'all 0.2s'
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
