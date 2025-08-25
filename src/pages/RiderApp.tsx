import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Clock, Phone, MessageCircle, Star, User, CreditCard, Menu, Search } from 'lucide-react';

declare global {
  interface Window {
    google: any;
    initMap: () => void;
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

interface PaymentMethod {
  id: string;
  type: 'credit' | 'apple_pay' | 'google_pay' | 'paypal';
  name: string;
  details: string;
  icon: string;
  isDefault?: boolean;
}

interface RideHistoryItem {
  id: string;
  destination: string;
  pickup: string;
  date: string;
  time: string;
  fare: number;
  driver: string;
  rating: number;
  status: 'completed' | 'cancelled';
}

interface FavoriteDestination {
  id: string;
  name: string;
  address: string;
  type: 'home' | 'work' | 'custom';
  icon: string;
}

interface DriverLocation {
  lat: number;
  lng: number;
  heading: number;
  speed: number;
}

interface LocationSuggestion {
  place_id: string;
  description: string;
  main_text: string;
  secondary_text: string;
}

// Placeholder for Driver interface, assuming it will be defined elsewhere or needs a basic structure
interface Driver {
  id: string;
  name: string;
  vehicle: {
    model: string;
    color: string;
  };
  rating: number;
  photo?: string;
}


export default function RiderApp() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number} | null>(null);
  const [destination, setDestination] = useState<string>('');
  const [selectedRide, setSelectedRide] = useState<string>('standard');
  const [currentStep, setCurrentStep] = useState<'booking' | 'searching' | 'matched' | 'pickup' | 'riding' | 'completed'>('booking');
  const [rideData, setRideData] = useState<any>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [pickupMarker, setPickupMarker] = useState<any>(null);
  const [autocompleteService, setAutocompleteService] = useState<any>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [isScheduled, setIsScheduled] = useState(false);
  const [recurringType, setRecurringType] = useState('none');
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date | null>(null);
  const [timeSlots, setTimeSlots] = useState<string[]>([]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
  const [showCalendarPicker, setShowCalendarPicker] = useState(false);
  const [isListeningForVoice, setIsListeningForVoice] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);
  const [fareBreakdown, setFareBreakdown] = useState<any>(null);
  const [selectedTip, setSelectedTip] = useState<number>(0);
  const [showTipSelection, setShowTipSelection] = useState(false);
  const [rideHistory, setRideHistory] = useState<RideHistoryItem[]>([]);
  const [showRideHistory, setShowRideHistory] = useState(false);
  const [favoriteDestinations, setFavoriteDestinations] = useState<FavoriteDestination[]>([]);
  const [driverLocation, setDriverLocation] = useState<DriverLocation | null>(null);
  const [driverTrackingLine, setDriverTrackingLine] = useState<any>(null);
  const [realTimeETA, setRealTimeETA] = useState<number | null>(null);
  const [emergencyContact, setEmergencyContact] = useState<string>('');
  const [showEmergencyPanel, setShowEmergencyPanel] = useState(false);
  const [tripSharedContacts, setTripSharedContacts] = useState<string[]>([]);
  const [showMessaging, setShowMessaging] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [pickup, setPickup] = useState<{lat: number, lng: number} | null>(null);
  const [currentRide, setCurrentRide] = useState<any>(null);
  const [rideStatus, setRideStatus] = useState<'idle' | 'booking' | 'confirmed' | 'in-progress' | 'completed'>('idle');
  const [fareEstimate, setFareEstimate] = useState<any>(null);
  const [selectedDriver, setSelectedDriver] = useState<string>('');
  const [isRushHour, setIsRushHour] = useState(false);

  const rideOptions: RideOption[] = [
    { id: 'economy', name: 'Economy', description: 'Compact cars • Budget-friendly', icon: '🚗', price: 12.50, eta: 8, multiplier: 1.0 },
    { id: 'standard', name: 'Standard', description: 'Mid-size sedans • Comfortable', icon: '🚙', price: 18.75, eta: 5, multiplier: 1.2 },
    { id: 'xl', name: 'XL', description: 'SUVs & minivans • Up to 6 passengers', icon: '🚐', price: 24.60, eta: 10, multiplier: 1.5 },
    { id: 'premium', name: 'Premium', description: 'Luxury vehicles • Premium experience', icon: '🏎️', price: 28.90, eta: 7, multiplier: 1.8 }
  ];

  // Mock driver data for initial setup
  const [drivers, setDrivers] = useState<Driver[]>([
    { id: 'driver_1', name: 'Alex R.', vehicle: { model: 'Toyota Camry', color: 'Blue' }, rating: 4.8 },
    { id: 'driver_2', name: 'Sarah M.', vehicle: { model: 'Honda Civic', color: 'Red' }, rating: 4.7 },
    { id: 'driver_3', name: 'Mike T.', vehicle: { model: 'Nissan Altima', color: 'White' }, rating: 4.9 },
  ]);

  useEffect(() => {
    initializeGoogleMaps();
    loadPaymentMethods();
    loadRideHistory();
    loadFavoriteDestinations();
    requestNotificationPermission();
  }, []);

  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          showNotification('🔔 Notifications enabled! You\'ll get updates about your ride.', 'success');
        }
      } catch (error) {
        console.log('Notification permission request failed:', error);
      }
    }
  };

  const loadPaymentMethods = () => {
    const methods = [
      {
        id: 'visa_4567',
        type: 'credit' as const,
        name: 'Visa',
        details: '****4567',
        icon: '💳',
        isDefault: true
      },
      {
        id: 'apple_pay',
        type: 'apple_pay' as const,
        name: 'Apple Pay',
        details: 'iPhone',
        icon: '🍎'
      },
      {
        id: 'google_pay',
        type: 'google_pay' as const,
        name: 'Google Pay',
        details: 'Linked',
        icon: '🔵'
      },
      {
        id: 'paypal',
        type: 'paypal' as const,
        name: 'PayPal',
        details: 'john@email.com',
        icon: '🌐'
      }
    ];
    setPaymentMethods(methods);
    setSelectedPaymentMethod(methods[0]);
  };

  const loadRideHistory = () => {
    setRideHistory([
      {
        id: 'ride_001',
        destination: 'Starbucks Coffee, 123 Main St',
        pickup: 'Home, 456 Oak Ave',
        date: '2024-01-15',
        time: '14:30',
        fare: 12.50,
        driver: 'Michael Chen',
        rating: 4.9,
        status: 'completed'
      },
      {
        id: 'ride_002',
        destination: 'Downtown Office, 789 Business Ave',
        pickup: 'Home, 456 Oak Ave',
        date: '2024-01-14',
        time: '08:15',
        fare: 18.75,
        driver: 'Sarah Williams',
        rating: 4.8,
        status: 'completed'
      },
      {
        id: 'ride_003',
        destination: 'Airport Terminal 2',
        pickup: 'Hotel, 321 Park St',
        date: '2024-01-13',
        time: '06:45',
        fare: 45.20,
        driver: 'David Rodriguez',
        rating: 5.0,
        status: 'completed'
      }
    ]);
  };

  const loadFavoriteDestinations = () => {
    setFavoriteDestinations([
      {
        id: 'home',
        name: 'Home',
        address: '456 Oak Avenue',
        type: 'home',
        icon: '🏠'
      },
      {
        id: 'work',
        name: 'Work',
        address: '789 Business Ave',
        type: 'work',
        icon: '💼'
      },
      {
        id: 'gym',
        name: 'Fitness Center',
        address: '123 Health St',
        type: 'custom',
        icon: '💪'
      }
    ]);
  };

  const initializeGoogleMaps = () => {
    // Check if Google Maps is already loaded
    if (window.google && window.google.maps) {
      initializeMap();
      return;
    }

    // Create script element for Google Maps API
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyCYJnVS_4EdeLrxACl4W5eTOCQiwgYTk28&libraries=places,geometry&callback=initMap`;
    script.async = true;
    script.defer = true;

    // Define global callback function
    window.initMap = () => {
      console.log('Google Maps API loaded successfully');
      initializeMap();
    };

    script.onerror = () => {
      console.error('Failed to load Google Maps API');
      setIsMapLoaded(false);
    };

    document.head.appendChild(script);
  };

  const initializeMap = () => {
    if (!mapRef.current || !window.google || !window.google.maps) {
      console.error('Map container or Google Maps API not available');
      return;
    }

    try {
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        center: { lat: 40.7128, lng: -74.0060 },
        zoom: 15,
        mapTypeId: 'roadmap',
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: true,
        streetViewControl: true,
        fullscreenControl: true,
        gestureHandling: 'cooperative',
        clickableIcons: true,
        keyboardShortcuts: true,
        scrollwheel: true,
        rotateControl: true,
        scaleControl: true
      });

      setMap(mapInstance);
      setIsMapLoaded(true);
      console.log('Map initialized successfully');

      // Initialize autocomplete service
      const autoCompleteService = new window.google.maps.places.AutocompleteService();
      setAutocompleteService(autoCompleteService);

      // Get user's current location
      getCurrentLocation(mapInstance);

    } catch (error) {
      console.error('Error initializing map:', error);
      setIsMapLoaded(false);
    }
  };

  const getCurrentLocation = (mapInstance?: any) => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCurrentLocation(location);
          setPickup(location); // Set current location as pickup

          if (mapInstance) {
            mapInstance.setCenter(location);
            addCurrentLocationMarker(mapInstance, location);
            addNearbyDrivers(mapInstance, location);
          }
        },
        (error) => {
          console.warn('Geolocation error:', error);
          // Fallback to NYC
          const fallbackLocation = { lat: 40.7128, lng: -74.0060 };
          setCurrentLocation(fallbackLocation);
          setPickup(fallbackLocation); // Set fallback location as pickup

          if (mapInstance) {
            mapInstance.setCenter(fallbackLocation);
            addCurrentLocationMarker(mapInstance, fallbackLocation);
            addNearbyDrivers(mapInstance, fallbackLocation);
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000
        }
      );
    } else {
      const fallbackLocation = { lat: 40.7128, lng: -74.0060 };
      setCurrentLocation(fallbackLocation);
      setPickup(fallbackLocation); // Set fallback location as pickup

      if (mapInstance) {
        mapInstance.setCenter(fallbackLocation);
        addCurrentLocationMarker(mapInstance, fallbackLocation);
        addNearbyDrivers(mapInstance, fallbackLocation);
      }
    }
  };

  const addCurrentLocationMarker = (mapInstance: any, location: {lat: number, lng: number}) => {
    if (!window.google || !window.google.maps) return;

    // Create draggable pickup location marker
    const pickup = new window.google.maps.Marker({
      position: location,
      map: mapInstance,
      title: 'Pickup Location (Drag to adjust)',
      draggable: true,
      icon: {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
          <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <circle cx="20" cy="20" r="18" fill="#4285F4" stroke="white" stroke-width="3"/>
            <circle cx="20" cy="20" r="8" fill="white"/>
            <text x="20" y="25" text-anchor="middle" fill="#4285F4" font-size="10" font-weight="bold">📍</text>
          </svg>
        `),
        scaledSize: new window.google.maps.Size(40, 40),
        anchor: new window.google.maps.Point(20, 20)
      }
    });

    // Add drag event listener
    pickup.addListener('dragend', () => {
      const newPosition = pickup.getPosition();
      if (newPosition) {
        const newLocation = {
          lat: newPosition.lat(),
          lng: newPosition.lng()
        };
        setCurrentLocation(newLocation);
        setPickup(newLocation); // Update pickup location
        updatePickupAddress(newLocation);
      }
    });

    setPickupMarker(pickup);

    // Add pulsing circle around pickup location
    const pulseCircle = new window.google.maps.Circle({
      strokeColor: '#4285F4',
      strokeOpacity: 0.3,
      strokeWeight: 2,
      fillColor: '#4285F4',
      fillOpacity: 0.1,
      map: mapInstance,
      center: location,
      radius: 100
    });

    // Update circle position when marker is dragged
    pickup.addListener('drag', () => {
      const position = pickup.getPosition();
      if (position) {
        pulseCircle.setCenter(position);
      }
    });
  };

  const updatePickupAddress = (location: {lat: number, lng: number}) => {
    if (!window.google || !window.google.maps) return;

    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ location }, (results, status) => {
      if (status === 'OK' && results && results[0]) {
        // You can update UI here to show the new pickup address
        console.log('New pickup address:', results[0].formatted_address);
        // For simplicity, we'll just log it. In a real app, you'd update state.
      }
    });
  };

  const [openInfoWindow, setOpenInfoWindow] = useState<any>(null);
  const [driverMarkers, setDriverMarkers] = useState<any[]>([]);

  const addNearbyDrivers = (mapInstance: any, location: {lat: number, lng: number}) => {
    if (!window.google || !window.google.maps) return;

    const driversData = [
      { 
        lat: location.lat + 0.005, 
        lng: location.lng + 0.003, 
        name: 'Alex R.', 
        eta: '2 min',
        vehicle: 'Toyota Camry',
        color: 'Blue',
        heading: 45,
        speed: 25
      },
      { 
        lat: location.lat - 0.003, 
        lng: location.lng + 0.007, 
        name: 'Sarah M.', 
        eta: '4 min',
        vehicle: 'Honda Civic',
        color: 'Red',
        heading: 180,
        speed: 30
      },
      { 
        lat: location.lat + 0.008, 
        lng: location.lng - 0.004, 
        name: 'Mike T.', 
        eta: '5 min',
        vehicle: 'Nissan Altima',
        color: 'White',
        heading: 270,
        speed: 20
      },
      { 
        lat: location.lat - 0.007, 
        lng: location.lng - 0.003, 
        name: 'Lisa K.', 
        eta: '6 min',
        vehicle: 'Ford Fusion',
        color: 'Black',
        heading: 90,
        speed: 35
      },
      { 
        lat: location.lat + 0.002, 
        lng: location.lng + 0.009, 
        name: 'John D.', 
        eta: '7 min',
        vehicle: 'Hyundai Elantra',
        color: 'Silver',
        heading: 135,
        speed: 28
      }
    ];

    const markers: any[] = [];

    driversData.forEach((driver) => {
      // Create realistic car icon that faces the correct direction (Uber-style)
      const createCarIcon = (color: string, heading: number, vehicleType: string = 'standard') => {
        const colorMap: { [key: string]: string } = {
          'Blue': '#2563eb',
          'Red': '#dc2626',
          'White': '#ffffff',
          'Black': '#1f2937',
          'Silver': '#9ca3af'
        };

        const fillColor = colorMap[color] || '#2563eb';
        const strokeColor = '#1f2937';
        const lightColor = color === 'Black' ? '#ffffff' : '#fffbeb';

        // Different car shapes based on vehicle type
        let carSVG = '';

        if (vehicleType === 'economy') {
          // Compact car - smaller, more rounded
          carSVG = `
            <!-- Compact car body -->
            <rect x="8" y="13" width="16" height="6" rx="3" fill="${fillColor}" stroke="${strokeColor}" stroke-width="0.8"/>
            <rect x="9" y="10" width="14" height="5" rx="2.5" fill="${fillColor}" stroke="${strokeColor}" stroke-width="0.8"/>
            <!-- Compact windshield -->
            <rect x="10" y="11" width="12" height="3" rx="1.5" fill="rgba(173,216,230,0.8)" stroke="${strokeColor}" stroke-width="0.5"/>
            <!-- Compact wheels -->
            <circle cx="11" cy="20" r="2" fill="#374151" stroke="${strokeColor}" stroke-width="0.6"/>
            <circle cx="11" cy="20" r="1.2" fill="#6b7280"/>
            <circle cx="21" cy="20" r="2" fill="#374151" stroke="${strokeColor}" stroke-width="0.6"/>
            <circle cx="21" cy="20" r="1.2" fill="#6b7280"/>
          `;
        } else if (vehicleType === 'xl') {
          // SUV/Minivan - taller, more boxy
          carSVG = `
            <!-- SUV body -->
            <rect x="6" y="11" width="20" height="9" rx="2" fill="${fillColor}" stroke="${strokeColor}" stroke-width="0.8"/>
            <rect x="7" y="7" width="18" height="7" rx="2" fill="${fillColor}" stroke="${strokeColor}" stroke-width="0.8"/>
            <!-- SUV windshield -->
            <rect x="8" y="8" width="16" height="5" rx="2" fill="rgba(173,216,230,0.8)" stroke="${strokeColor}" stroke-width="0.5"/>
            <!-- SUV wheels - larger -->
            <circle cx="10" cy="22" r="3" fill="#374151" stroke="${strokeColor}" stroke-width="0.8"/>
            <circle cx="10" cy="22" r="2" fill="#6b7280"/>
            <circle cx="22" cy="22" r="3" fill="#374151" stroke="${strokeColor}" stroke-width="0.8"/>
            <circle cx="22" cy="22" r="2" fill="#6b7280"/>
            <!-- Roof rails -->
            <rect x="7.5" y="7.5" width="17" height="0.5" rx="0.25" fill="${strokeColor}"/>
          `;
        } else if (vehicleType === 'premium') {
          // Luxury sedan - sleek, low profile
          carSVG = `
            <!-- Luxury car body -->
            <rect x="5" y="13" width="22" height="7" rx="3" fill="${fillColor}" stroke="${strokeColor}" stroke-width="0.8"/>
            <rect x="7" y="9" width="18" height="6" rx="3" fill="${fillColor}" stroke="${strokeColor}" stroke-width="0.8"/>
            <!-- Premium windshield -->
            <rect x="8" y="10" width="16" height="4" rx="2" fill="rgba(173,216,230,0.8)" stroke="${strokeColor}" stroke-width="0.5"/>
            <!-- Premium wheels - stylish -->
            <circle cx="9" cy="21" r="2.5" fill="#374151" stroke="${strokeColor}" stroke-width="0.8"/>
            <circle cx="9" cy="21" r="1.5" fill="#6b7280"/>
            <circle cx="23" cy="21" r="2.5" fill="#374151" stroke="${strokeColor}" stroke-width="0.8"/>
            <circle cx="23" cy="21" r="1.5" fill="#6b7280"/>
            <!-- Premium grille -->
            <rect x="4.5" y="14.5" width="1" height="3" rx="0.5" fill="${lightColor}" stroke="${strokeColor}" stroke-width="0.3"/>
            <!-- Chrome accents -->
            <rect x="7" y="12" width="18" height="0.5" rx="0.25" fill="#e5e7eb"/>
          `;
        } else {
          // Standard sedan
          carSVG = `
            <!-- Standard car body -->
            <rect x="6" y="12" width="20" height="8" rx="2" fill="${fillColor}" stroke="${strokeColor}" stroke-width="0.8"/>
            <rect x="8" y="8" width="16" height="6" rx="3" fill="${fillColor}" stroke="${strokeColor}" stroke-width="0.8"/>
            <!-- Standard windshield -->
            <rect x="9" y="9" width="14" height="4" rx="2" fill="rgba(173,216,230,0.8)" stroke="${strokeColor}" stroke-width="0.5"/>
            <!-- Standard wheels -->
            <circle cx="10" cy="21" r="2.5" fill="#374151" stroke="${strokeColor}" stroke-width="0.8"/>
            <circle cx="10" cy="21" r="1.5" fill="#6b7280"/>
            <circle cx="22" cy="21" r="2.5" fill="#374151" stroke="${strokeColor}" stroke-width="0.8"/>
            <circle cx="22" cy="21" r="1.5" fill="#6b7280"/>
            <!-- Side windows -->
            <rect x="10" y="9.5" width="4" height="3" rx="1" fill="rgba(173,216,230,0.6)" stroke="${strokeColor}" stroke-width="0.3"/>
            <rect x="18" y="9.5" width="4" height="3" rx="1" fill="rgba(173,216,230,0.6)" stroke="${strokeColor}" stroke-width="0.3"/>
            <!-- Door handles -->
            <circle cx="8.5" cy="16" r="0.4" fill="${strokeColor}"/>
            <circle cx="23.5" cy="16" r="0.4" fill="${strokeColor}"/>
          `;
        }

        return {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <g transform="rotate(${heading} 16 16)">
                <!-- Car shadow -->
                <ellipse cx="16.5" cy="24.5" rx="12" ry="3" fill="rgba(0,0,0,0.2)"/>

                ${carSVG}

                <!-- Front bumper -->
                <rect x="5" y="14" width="2" height="4" rx="1" fill="${fillColor}" stroke="${strokeColor}" stroke-width="0.8"/>

                <!-- Rear bumper -->
                <rect x="25" y="14" width="2" height="4" rx="1" fill="${fillColor}" stroke="${strokeColor}" stroke-width="0.8"/>

                <!-- Headlights -->
                <circle cx="5" cy="15" r="1.2" fill="${lightColor}" stroke="${strokeColor}" stroke-width="0.5"/>
                <circle cx="5" cy="17" r="1.2" fill="${lightColor}" stroke="${strokeColor}" stroke-width="0.5"/>

                <!-- Taillights -->
                <circle cx="27" cy="15" r="1" fill="#ef4444" stroke="${strokeColor}" stroke-width="0.5"/>
                <circle cx="27" cy="17" r="1" fill="#ef4444" stroke="${strokeColor}" stroke-width="0.5"/>

                <!-- Movement direction indicator -->
                <polygon points="14,4 18,7 14,7" fill="#10b981" stroke="white" stroke-width="0.5"/>
              </g>

              <!-- Online status indicator -->
              <circle cx="26" cy="6" r="4" fill="#10b981" stroke="white" stroke-width="2"/>
              <circle cx="26" cy="6" r="2" fill="white"/>
              <text x="26" y="8.5" text-anchor="middle" fill="#10b981" font-size="4" font-weight="bold">✓</text>
            </svg>
          `),
          scaledSize: new window.google.maps.Size(32, 32),
          anchor: new window.google.maps.Point(16, 16)
        };
      };

      const driverMarker = new window.google.maps.Marker({
        position: { lat: driver.lat, lng: driver.lng },
        map: mapInstance,
        title: `${driver.name} - ${driver.eta} away`,
        icon: createCarIcon(driver.color, driver.heading, 'standard')
      });

      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="padding: 14px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; min-width: 200px;">
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
              <div style="width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #3b82f6, #1d4ed8); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 14px;">
                ${driver.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <div style="font-weight: 600; color: #1f2937; font-size: 16px;">${driver.name}</div>
                <div style="font-size: 12px; color: #10b981; font-weight: 500;">🟢 Available • ${driver.eta}</div>
              </div>
            </div>
            <div style="background: #f8fafc; padding: 10px; border-radius: 8px; margin-bottom: 8px;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                <span style="font-size: 12px; color: #6b7280;">Vehicle:</span>
                <span style="font-size: 12px; font-weight: 600; color: #1f2937;">${driver.vehicle}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                <span style="font-size: 12px; color: #6b7280;">Color:</span>
                <span style="font-size: 12px; font-weight: 600; color: #1f2937;">${driver.color}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                <span style="font-size: 12px; color: #6b7280;">Speed:</span>
                <span style="font-size: 12px; font-weight: 600; color: #1f2937;">${driver.speed} mph</span>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="font-size: 12px; color: #6b7280;">Rating:</span>
                <span style="font-size: 12px; font-weight: 600; color: #1f2937;">4.8 ⭐</span>
              </div>
            </div>
            <div style="display: flex; gap: 8px;">
              <button style="flex: 1; background: #3b82f6; color: white; border: none; padding: 8px 12px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer;">
                📞 Call
              </button>
              <button style="flex: 1; background: #10b981; color: white; border: none; padding: 8px 12px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer;">
                💬 Message
              </button>
            </div>
          </div>
        `
      });

      // Store marker and info window data
      const markerData = {
        marker: driverMarker,
        infoWindow: infoWindow,
        driver: driver
      };

      markers.push(markerData);

      driverMarker.addListener('click', () => {
        // Close any previously open info window
        if (openInfoWindow) {
          openInfoWindow.close();
        }

        // Open the clicked driver's info window
        infoWindow.open(mapInstance, driverMarker);
        setOpenInfoWindow(infoWindow);
      });

      // Animate driver movement with realistic street-following behavior
      const animateDriver = () => {
        setInterval(() => {
          const currentPos = driverMarker.getPosition();
          if (!currentPos) return;

          // Calculate new position with more realistic movement
          const currentLat = currentPos.lat();
          const currentLng = currentPos.lng();

          // Simulate following roads with small random movements
          const maxMovement = 0.0002; // Smaller movements for more realistic driving
          const latChange = (Math.random() - 0.5) * maxMovement;
          const lngChange = (Math.random() - 0.5) * maxMovement;

          const newLat = currentLat + latChange;
          const newLng = currentLng + lngChange;

          // Update heading based on movement direction
          const newHeading = Math.atan2(lngChange, latChange) * 180 / Math.PI + 90;
          driver.heading = newHeading;

          // Vary speed realistically
          driver.speed = Math.max(15, Math.min(45, driver.speed + (Math.random() - 0.5) * 5));

          // Update marker position
          const newPosition = new window.google.maps.LatLng(newLat, newLng);
          driverMarker.setPosition(newPosition);

          // Update marker icon with new heading and realistic car appearance
          driverMarker.setIcon(createCarIcon(driver.color, driver.heading, 'standard'));

          // Update info window content if it's open
          if (openInfoWindow === infoWindow) {
            infoWindow.setContent(`
              <div style="padding: 14px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; min-width: 200px;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
                  <div style="width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #3b82f6, #1d4ed8); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 14px;">
                    ${driver.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <div style="font-weight: 600; color: #1f2937; font-size: 16px;">${driver.name}</div>
                    <div style="font-size: 12px; color: #10b981; font-weight: 500;">🟢 Available • ${driver.eta}</div>
                  </div>
                </div>
                <div style="background: #f8fafc; padding: 10px; border-radius: 8px; margin-bottom: 8px;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                    <span style="font-size: 12px; color: #6b7280;">Vehicle:</span>
                    <span style="font-size: 12px; font-weight: 600; color: #1f2937;">${driver.vehicle}</span>
                  </div>
                  <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                    <span style="font-size: 12px; color: #6b7280;">Color:</span>
                    <span style="font-size: 12px; font-weight: 600; color: #1f2937;">${driver.color}</span>
                  </div>
                  <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                    <span style="font-size: 12px; color: #6b7280;">Speed:</span>
                    <span style="font-size: 12px; font-weight: 600; color: #1f2937;">${Math.round(driver.speed)} mph</span>
                  </div>
                  <div style="display: flex; justify-content: space-between;">
                    <span style="font-size: 12px; color: #6b7280;">Rating:</span>
                    <span style="font-size: 12px; font-weight: 600; color: #1f2937;">4.8 ⭐</span>
                  </div>
                </div>
                <div style="display: flex; gap: 8px;">
                  <button style="flex: 1; background: #3b82f6; color: white; border: none; padding: 8px 12px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer;">
                    📞 Call
                  </button>
                  <button style="flex: 1; background: #10b981; color: white; border: none; padding: 8px 12px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer;">
                    💬 Message
                  </button>
                </div>
              </div>
            `);
          }
        }, 3000);
      };

      animateDriver();
    });

    setDriverMarkers(markers);

    // Close info window when clicking on map
    mapInstance.addListener('click', () => {
      if (openInfoWindow) {
        openInfoWindow.close();
        setOpenInfoWindow(null);
      }
    });
  };

  const handleDestinationInput = (value: string) => {
    setDestination(value);

    if (value.length > 2 && autocompleteService) {
      const request = {
        input: value,
        componentRestrictions: { country: 'us' },
        types: ['establishment', 'geocode']
      };

      autocompleteService.getPlacePredictions(request, (predictions: any[], status: any) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions) {
          const formattedSuggestions = predictions.slice(0, 5).map(prediction => ({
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

  const selectSuggestion = (suggestion: LocationSuggestion) => {
    setDestination(suggestion.description);
    setShowSuggestions(false);

    // Get place details and add destination marker
    const placesService = new window.google.maps.places.PlacesService(map);
    const request = {
      placeId: suggestion.place_id,
      fields: ['name', 'geometry', 'formatted_address']
    };

    placesService.getDetails(request, (place: any, status: any) => {
      if (status === window.google.maps.places.PlacesServiceStatus.OK && place) {
        const destinationLocation = {
          lat: place.geometry.location.lat(),
          lng: place.geometry.location.lng()
        };
        setDestination(place.name); // Set actual place name as destination
        addDestinationMarker(destinationLocation, place.name);
        calculateRoute(currentLocation, destinationLocation);
      }
    });
  };

  const addDestinationMarker = (location: {lat: number, lng: number}, title: string) => {
    if (!window.google || !window.google.maps) return;

    const destinationMarker = new window.google.maps.Marker({
      position: location,
      map: map,
      title: title,
      icon: {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
          <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <circle cx="20" cy="20" r="18" fill="#EF4444" stroke="white" stroke-width="3"/>
            <circle cx="20" cy="20" r="8" fill="white"/>
            <text x="20" y="25" text-anchor="middle" fill="#EF4444" font-size="10" font-weight="bold">🎯</text>
          </svg>
        `),
        scaledSize: new window.google.maps.Size(40, 40),
        anchor: new window.google.maps.Point(20, 40)
      }
    });
  };

  const calculateRoute = (origin: {lat: number, lng: number} | null, destination: {lat: number, lng: number}) => {
    if (!origin || !window.google || !window.google.maps) return;

    const directionsService = new window.google.maps.DirectionsService();
    const directionsRenderer = new window.google.maps.DirectionsRenderer({
      suppressMarkers: true,
      polylineOptions: {
        strokeColor: '#3b82f6',
        strokeWeight: 4,
        strokeOpacity: 0.8
      }
    });

    directionsRenderer.setMap(map);

    const request = {
      origin: origin,
      destination: destination,
      travelMode: window.google.maps.TravelMode.DRIVING,
      avoidTolls: false,
      avoidHighways: false
    };

    directionsService.route(request, (result: any, status: any) => {
      if (status === 'OK') {
        directionsRenderer.setDirections(result);

        // Fit bounds to show both pickup and destination
        const bounds = new window.google.maps.LatLngBounds();
        bounds.extend(origin);
        bounds.extend(destination);
        map.fitBounds(bounds, { padding: 80 });
      }
    });
  };

  const startDriverTracking = (driverData: any) => {
    if (!window.google || !window.google.maps) return;

    // Initialize driver location (simulate starting position)
    const initialDriverLocation = {
      lat: currentLocation ? currentLocation.lat + 0.005 : 40.7138,
      lng: currentLocation ? currentLocation.lng + 0.003 : -74.0050,
      heading: 180,
      speed: 25
    };

    setDriverLocation(initialDriverLocation);

    // Create driver marker with enhanced icon (no background color)
    const driverMarker = new window.google.maps.Marker({
      position: { lat: initialDriverLocation.lat, lng: initialDriverLocation.lng },
      map: map,
      title: `${driverData.driver} - Your Driver`,
      icon: {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
          <svg width="44" height="44" viewBox="0 0 44 44" xmlns="http://www.w3.org/2000/svg">
            <!-- Car shadow -->
            <ellipse cx="22.5" cy="37.5" rx="16" ry="4" fill="rgba(0,0,0,0.2)"/>

            <!-- Main car body -->
            <rect x="10" y="20" width="24" height="10" rx="2" fill="#2563eb" stroke="#1f2937" stroke-width="1"/>

            <!-- Car roof/cabin -->
            <rect x="12" y="15" width="20" height="8" rx="4" fill="#2563eb" stroke="#1f2937" stroke-width="1"/>

            <!-- Windshield -->
            <rect x="13" y="16" width="18" height="6" rx="3" fill="rgba(173,216,230,0.8)" stroke="#1f2937" stroke-width="0.5"/>

            <!-- Front bumper -->
            <rect x="8" y="22" width="3" height="6" rx="1.5" fill="#2563eb" stroke="#1f2937" stroke-width="1"/>

            <!-- Rear bumper -->
            <rect x="33" y="22" width="3" height="6" rx="1.5" fill="#2563eb" stroke="#1f2937" stroke-width="1"/>

            <!-- Headlights -->
            <circle cx="8" cy="23" r="1.5" fill="#fffbeb" stroke="#1f2937" stroke-width="0.5"/>
            <circle cx="8" cy="27" r="1.5" fill="#fffbeb" stroke="#1f2937" stroke-width="0.5"/>

            <!-- Taillights -->
            <circle cx="36" cy="23" r="1.2" fill="#ef4444" stroke="#1f2937" stroke-width="0.5"/>
            <circle cx="36" cy="27" r="1.2" fill="#ef4444" stroke="#1f2937" stroke-width="0.5"/>

            <!-- Wheels -->
            <circle cx="15" cy="32" r="3.5" fill="#374151" stroke="#1f2937" stroke-width="1"/>
            <circle cx="15" cy="32" r="2.2" fill="#6b7280"/>
            <circle cx="29" cy="32" r="3.5" fill="#374151" stroke="#1f2937" stroke-width="1"/>
            <circle cx="29" cy="32" r="2.2" fill="#6b7280"/>

            <!-- Side windows -->
            <rect x="14" y="17" width="6" height="4" rx="1.5" fill="rgba(173,216,230,0.6)" stroke="#1f2937" stroke-width="0.3"/>
            <rect x="24" y="17" width="6" height="4" rx="1.5" fill="rgba(173,216,230,0.6)" stroke="#1f2937" stroke-width="0.3"/>

            <!-- Door handles -->
            <circle cx="12" cy="25" r="0.6" fill="#1f2937"/>
            <circle cx="32" cy="25" r="0.6" fill="#1f2937"/>

            <!-- Movement direction indicator -->
            <polygon points="18,5 26,10 18,10" fill="#10b981" stroke="white" stroke-width="0.5"/>

            <!-- Pulse ring for your driver -->
            <circle cx="22" cy="25" r="35" fill="none" stroke="#10b981" stroke-width="2" stroke-dasharray="12,6" opacity="0.4">
              <animateTransform attributeName="transform" type="rotate" dur="4s" values="0 22 25;360 22 25" repeatCount="indefinite"/>
            </circle>
          </svg>
        `),
        scaledSize: new window.google.maps.Size(44, 44),
        anchor: new window.google.maps.Point(22, 22)
      }
    });

    // Create enhanced tracking line
    const trackingLine = new window.google.maps.Polyline({
      path: [
        { lat: initialDriverLocation.lat, lng: initialDriverLocation.lng },
        currentLocation || { lat: 40.7128, lng: -74.0060 }
      ],
      geodesic: true,
      strokeColor: '#10B981',
      strokeOpacity: 0.8,
      strokeWeight: 4,
      icons: [{
        icon: {
          path: window.google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
          scale: 4,
          fillColor: '#10B981',
          fillOpacity: 1,
          strokeWeight: 0
        },
        repeat: '80px'
      }]
    });

    trackingLine.setMap(map);
    setDriverTrackingLine(trackingLine);

    let updateCount = 0;
    let hasNotifiedArrival = false;
    let hasNotified5Min = false;
    let hasNotified2Min = false;
    let routeStepIndex = 0;
    let routeSteps: any[] = [];

    // Get route from driver to pickup location for realistic movement
    const directionsService = new window.google.maps.DirectionsService();
    directionsService.route({
      origin: initialDriverLocation,
      destination: currentLocation,
      travelMode: window.google.maps.TravelMode.DRIVING,
      avoidTolls: false,
      avoidHighways: false
    }, (result: any, status: any) => {
      if (status === 'OK' && result.routes[0]) {
        routeSteps = result.routes[0].legs[0].steps;
      }
    });

    // Enhanced real-time driver movement simulation following streets
    const trackingInterval = setInterval(() => {
      setDriverLocation(prevLocation => {
        if (!prevLocation || !currentLocation) return prevLocation;

        updateCount++;

        let newLocation;

        // If we have route steps, follow them for realistic street movement
        if (routeSteps.length > 0 && routeStepIndex < routeSteps.length) {
          const currentStep = routeSteps[routeStepIndex];
          const stepStart = currentStep.start_location;
          const stepEnd = currentStep.end_location;

          // Calculate progress along the current step
          const stepProgress = (updateCount % 10) / 10; // Move through each step in 10 updates

          if (stepProgress >= 1) {
            routeStepIndex++;
            updateCount = 0;
          }

          // Interpolate between step start and end points
          const lat = stepStart.lat() + (stepEnd.lat() - stepStart.lat()) * stepProgress;
          const lng = stepStart.lng() + (stepEnd.lng() - stepStart.lng()) * stepProgress;

          // Calculate heading based on direction of travel
          const latDiff = stepEnd.lat() - stepStart.lat();
          const lngDiff = stepEnd.lng() - stepStart.lng();
          const heading = Math.atan2(lngDiff, latDiff) * 180 / Math.PI + 90;

          newLocation = {
            lat: lat,
            lng: lng,
            heading: heading,
            speed: Math.random() * 10 + 20 // Realistic city driving speed 20-30 mph
          };
        } else {
          // Fallback to direct movement if no route available
          const latDiff = (currentLocation.lat - prevLocation.lat) * 0.15;
          const lngDiff = (currentLocation.lng - prevLocation.lng) * 0.15;

          // Add slight street-following variation
          const streetVariation = 0.0001;
          const randomLat = (Math.random() - 0.5) * streetVariation;
          const randomLng = (Math.random() - 0.5) * streetVariation;

          newLocation = {
            lat: prevLocation.lat + latDiff + randomLat,
            lng: prevLocation.lng + lngDiff + randomLng,
            heading: Math.atan2(lngDiff, latDiff) * 180 / Math.PI + 90,
            speed: Math.random() * 10 + 20
          };
        }

        // Update marker position with smooth animation
        driverMarker.setPosition({ lat: newLocation.lat, lng: newLocation.lng });

        // Update tracking line
        trackingLine.setPath([
          { lat: newLocation.lat, lng: newLocation.lng },
          currentLocation
        ]);

        // Calculate more accurate real-time ETA using Google Directions
        const distance = window.google.maps.geometry.spherical.computeDistanceBetween(
          new window.google.maps.LatLng(newLocation.lat, newLocation.lng),
          new window.google.maps.LatLng(currentLocation.lat, currentLocation.lng)
        );

        // Dynamic ETA calculation based on current traffic and speed
        const distanceInMiles = distance / 1609.34;
        const baseETA = (distanceInMiles / (newLocation.speed / 60)); // Convert mph to minutes
        const trafficDelay = isRushHour ? baseETA * 0.3 : 0;
        const etaMinutes = Math.max(1, Math.round(baseETA + trafficDelay));

        setRealTimeETA(etaMinutes);

        // Enhanced push notifications for different stages
        if (!hasNotified5Min && etaMinutes <= 5 && etaMinutes > 2) {
          hasNotified5Min = true;
          showNotification('🚗 Driver is 5 minutes away!', 'info');
        }

        if (!hasNotified2Min && etaMinutes <= 2 && etaMinutes > 0) {
          hasNotified2Min = true;
          showNotification('🚙 Driver is 2 minutes away! Get ready.', 'warning');
          // Vibrate if supported
          if (navigator.vibrate) {
            navigator.vibrate([200, 100, 200]);
          }
        }

        // Check if driver has arrived (within 50 meters)
        if (distance < 50 && !hasNotifiedArrival) {
          hasNotifiedArrival = true;
          clearInterval(trackingInterval);
          setRealTimeETA(0);
          setCurrentStep('pickup');
          showNotification('🎉 Your driver has arrived!', 'success');

          // Enhanced arrival notification
          if (navigator.vibrate) {
            navigator.vibrate([300, 100, 300, 100, 300]);
          }

          // Auto-call driver after 30 seconds if no interaction
          setTimeout(() => {
            if (currentStep === 'pickup') {
              showNotification('💡 Tip: Call your driver if you can\'t find them!', 'info');
            }
          }, 30000);
        }

        return newLocation;
      });
    }, 3000); // Update every 3 seconds for more realistic movement

    // Clean up tracking on unmount or ride completion
    return () => {
      clearInterval(trackingInterval);
      if (trackingLine) trackingLine.setMap(null);
      if (driverMarker) driverMarker.setMap(null);
    };
  };

  const showNotification = (message: string, type: 'info' | 'warning' | 'success' | 'error') => {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 80px;
      left: 50%;
      transform: translateX(-50%);
      background: ${type === 'success' ? '#10b981' : type === 'warning' ? '#f59e0b' : type === 'error' ? '#ef4444' : '#3b82f6'};
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 14px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      z-index: 10000;
      animation: slideDown 0.3s ease-out;
      max-width: 300px;
      text-align: center;
    `;

    notification.textContent = message;
    document.body.appendChild(notification);

    // Add slide down animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideDown {
        from {
          opacity: 0;
          transform: translateX(-50%) translateY(-20px);
        }
        to {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }
      }
    `;
    document.head.appendChild(style);

    // Remove notification after 4 seconds
    setTimeout(() => {
      notification.style.animation = 'slideUp 0.3s ease-in';
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
        if (document.head.contains(style)) {
          document.head.removeChild(style);
        }
      }, 300);
    }, 4000);

    // Browser notification if permission granted
    if (Notification.permission === 'granted') {
      new Notification('RideFlow Update', {
        body: message,
        icon: '/favicon.svg'
      });
    }
  };

  const calculateFare = (distance: number) => {
    const baseFare = 3.50;
    const perMile = 1.50;
    const perMinute = 0.25;
    const estimatedTime = Math.ceil(distance * 2); // Rough estimate: 2 min per mile

    const distanceFare = distance * perMile;
    const timeFare = estimatedTime * perMinute;
    const subtotal = baseFare + distanceFare + timeFare;

    // Simple surge pricing (peak hours simulation)
    const hour = new Date().getHours();
    const surgePricing = (hour >= 17 && hour <= 19) || (hour >= 7 && hour <= 9) ? subtotal * 0.2 : 0;

    const total = subtotal + surgePricing;

    return {
      baseFare,
      distanceFare,
      timeFare,
      surgePricing,
      total,
      estimatedTime,
      distance
    };
  };

  const handleBookRide = () => {
    if (!pickup || !destination) {
      alert('Please set both pickup and destination locations');
      return;
    }

    if (!selectedPaymentMethod) {
      alert('Please select a payment method in your profile');
      return;
    }

    setRideStatus('booking');

    // Calculate distance (simplified)
    const distance = Math.sqrt(
      Math.pow(destination.lat - pickup.lat, 2) + 
      Math.pow(destination.lng - pickup.lng, 2)
    ) * 69; // Rough miles conversion

    const fare = calculateFare(distance);
    setFareEstimate(fare);

    // Simulate booking process
    setTimeout(() => {
      const ride = {
        id: 'ride_' + Date.now(),
        pickup,
        destination,
        fare,
        paymentMethod: selectedPaymentMethod,
        driver: drivers.find(d => d.id === selectedDriver) || drivers[0], // Fallback to first driver
        status: 'confirmed',
        estimatedArrival: new Date(Date.now() + fare.estimatedTime * 60000),
        bookedAt: new Date()
      };

      setCurrentRide(ride);
      setRideStatus('confirmed');

      // Auto-progress to in-progress after 30 seconds
      setTimeout(() => {
        setRideStatus('in-progress');
      }, 30000);

    }, 2000);
  };

  const cancelRide = () => {
    if (confirm('Are you sure you want to cancel this ride?')) {
      setCurrentRide(null);
      setRideStatus('idle');
      setFareEstimate(null);
      setDestination(''); // Clear destination when cancelling
      setPickup(null); // Clear pickup when cancelling
    }
  };

  const completeRide = () => {
    setRideStatus('completed');
    // Save ride to history
    const rideHistory = JSON.parse(localStorage.getItem('ride_history') || '[]');
    rideHistory.unshift({
      ...currentRide,
      completedAt: new Date(),
      finalFare: fareEstimate.total
    });
    localStorage.setItem('ride_history', JSON.stringify(rideHistory));

    // Reset state after 5 seconds
    setTimeout(() => {
      setCurrentRide(null);
      setRideStatus('idle');
      setFareEstimate(null);
      setDestination('');
      setPickup(null);
    }, 5000);
  };

  const handleVoiceCommand = () => {
    setIsListeningForVoice(true);

    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();

      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        console.log('Voice recognition started');
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript.toLowerCase();
        console.log('Voice input:', transcript);

        // Parse voice commands like "hey pi book me a ride to downtown"
        if (transcript.includes('book') && transcript.includes('ride') && transcript.includes('to')) {
          const destinationMatch = transcript.match(/to\s+(.+)$/);
          if (destinationMatch) {
            const spokenDestination = destinationMatch[1].trim();
            setDestination(spokenDestination);
            handleDestinationInput(spokenDestination);

            // Show feedback
            setTimeout(() => {
              alert(`🎤 Voice command received: "Book ride to ${spokenDestination}"`);
            }, 500);
          }
        } else {
          alert('🎤 Try saying: "Hey Pi, book me a ride to downtown" or similar');
        }

        setIsListeningForVoice(false);
      };

      recognition.onerror = (event: any) => {
        console.error('Voice recognition error:', event.error);
        setIsListeningForVoice(false);
        alert('Voice recognition not available. Please type your destination.');
      };

      recognition.onend = () => {
        setIsListeningForVoice(false);
      };

      recognition.start();
    } else {
      setIsListeningForVoice(false);
      alert('Voice recognition not supported in this browser. Please type your destination.');
    }
  };

  const generateTimeSlots = () => {
    const slots = [];
    const now = new Date();
    const today = new Date().toDateString();
    const selectedDateStr = selectedCalendarDate?.toDateString();

    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        const timeSlot = new Date();
        timeSlot.setHours(hour, minute, 0, 0);

        // If it's today, only show future time slots
        if (selectedDateStr === today) {
          if (timeSlot.getTime() <= now.getTime() + (30 * 60 * 1000)) { // 30 min buffer
            continue;
          }
        }

        const timeString = timeSlot.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });

        slots.push(timeString);
      }
    }
    return slots;
  };

  const handleScheduleToggle = () => {
    setIsScheduled(!isScheduled);
    if (!isScheduled) {
      setShowCalendarPicker(true);
      // Set default to tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setSelectedCalendarDate(tomorrow);
      setTimeSlots(generateTimeSlots());
    } else {
      setShowCalendarPicker(false);
      setSelectedCalendarDate(null);
      setSelectedTimeSlot('');
      setScheduleDate('');
      setScheduleTime('');
    }
  };

  const handleDateSelect = (date: Date) => {
    setSelectedCalendarDate(date);
    setScheduleDate(date.toISOString().split('T')[0]);
    setTimeSlots(generateTimeSlots());
    setSelectedTimeSlot('');
  };

  const handleTimeSlotSelect = (timeSlot: string) => {
    setSelectedTimeSlot(timeSlot);
    // Convert 12-hour format to 24-hour format for form input
    const [time, period] = timeSlot.split(' ');
    const [hours, minutes] = time.split(':');
    let hour24 = parseInt(hours);

    if (period === 'PM' && hour24 !== 12) {
      hour24 += 12;
    } else if (period === 'AM' && hour24 === 12) {
      hour24 = 0;
    }

    const time24 = `${hour24.toString().padStart(2, '0')}:${minutes}`;
    setScheduleTime(time24);
  };

  const renderCalendar = () => {
    const today = new Date();
    const currentMonth = selectedCalendarDate?.getMonth() || today.getMonth();
    const currentYear = selectedCalendarDate?.getFullYear() || today.getFullYear();

    const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
    const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);
    const firstDayWeekday = firstDayOfMonth.getDay();
    const daysInMonth = lastDayOfMonth.getDate();

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const days = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayWeekday; i++) {
      days.push(<div key={`empty-${i}`} style={{ padding: '12px' }}></div>);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentYear, currentMonth, day);
      const isToday = date.toDateString() === today.toDateString();
      const isSelected = selectedCalendarDate && date.toDateString() === selectedCalendarDate.toDateString();
      const isPast = date < today && !isToday;

      days.push(
        <div
          key={day}
          onClick={() => !isPast && handleDateSelect(date)}
          style={{
            padding: '12px',
            textAlign: 'center',
            cursor: isPast ? 'not-allowed' : 'pointer',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: isSelected ? '700' : '500',
            backgroundColor: isSelected ? '#3b82f6' : isToday ? '#eff6ff' : 'transparent',
            color: isSelected ? 'white' : isPast ? '#d1d5db' : isToday ? '#3b82f6' : '#1f2937',
            border: isToday && !isSelected ? '2px solid #3b82f6' : '2px solid transparent',
            opacity: isPast ? 0.4 : 1,
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => {
            if (!isPast && !isSelected) {
              e.currentTarget.style.backgroundColor = '#f3f4f6';
            }
          }}
          onMouseLeave={(e) => {
            if (!isPast && !isSelected) {
              e.currentTarget.style.backgroundColor = 'transparent';
            }
          }}
        >
          {day}
        </div>
      );
    }

    const navigateMonth = (direction: number) => {
      const newDate = new Date(currentYear, currentMonth + direction, 1);
      // Ensure we don't navigate to months before the current month if it's the current year
      if (newDate >= today || (newDate.getMonth() === today.getMonth() && newDate.getFullYear() === today.getFullYear())) {
        setSelectedCalendarDate(newDate);
      }
    };

    return (
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '20px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
        border: '2px solid #e5e7eb'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <button
            onClick={() => navigateMonth(-1)}
            disabled={currentYear === today.getFullYear() && currentMonth === today.getMonth()}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '20px',
              cursor: 'pointer',
              padding: '8px',
              borderRadius: '8px',
              opacity: (currentYear === today.getFullYear() && currentMonth === today.getMonth()) ? 0.3 : 1
            }}
          >
            ←
          </button>
          <h3 style={{
            fontSize: '18px',
            fontWeight: '700',
            color: '#1f2937',
            margin: 0
          }}>
            {monthNames[currentMonth]} {currentYear}
          </h3>
          <button
            onClick={() => navigateMonth(1)}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '20px',
              cursor: 'pointer',
              padding: '8px',
              borderRadius: '8px'
            }}
          >
            →
          </button>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '2px',
          marginBottom: '10px'
        }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} style={{
              padding: '8px',
              textAlign: 'center',
              fontSize: '12px',
              fontWeight: '600',
              color: '#6b7280'
            }}>
              {day}
            </div>
          ))}
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '2px'
        }}>
          {days}
        </div>
      </div>
    );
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
        padding: '12px 16px',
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
            borderRadius: '6px',
            padding: '6px',
            color: 'white',
            cursor: 'pointer'
          }}
        >
          <Menu size={18} />
        </button>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>RideFlow</h1>
          <p style={{ fontSize: '11px', opacity: 0.8, margin: 0 }}>Premium Rideshare</p>
        </div>
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <User size={18} />
        </div>
      </div>

      {/* Where to? Section */}
      <div style={{
        backgroundColor: 'white',
        padding: '16px',
        borderBottom: '1px solid #e5e7eb'
      }}>
        <div style={{ marginBottom: '12px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '12px'
          }}>
            <h2 style={{ 
              fontSize: '18px', 
              fontWeight: '700', 
              color: '#1f2937', 
              margin: 0,
              flex: 1
            }}>
              Where to?
            </h2>
            <button
              onClick={() => handleVoiceCommand()}
              disabled={isListeningForVoice}
              style={{
                background: isListeningForVoice 
                  ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' 
                  : 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                border: 'none',
                borderRadius: '10px',
                padding: '10px',
                color: 'white',
                cursor: isListeningForVoice ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '13px',
                fontWeight: '600',
                boxShadow: isListeningForVoice 
                  ? '0 2px 6px rgba(239, 68, 68, 0.3)' 
                  : '0 2px 6px rgba(59, 130, 246, 0.3)',
                opacity: isListeningForVoice ? 0.8 : 1,
                transform: isListeningForVoice ? 'scale(0.98)' : 'scale(1)',
                transition: 'all 0.2s'
              }}
            >
              🎤 {isListeningForVoice ? 'Listening...' : 'Hey Pi'}
            </button>
          </div>
          <div style={{ position: 'relative' }}>
            <Search size={20} style={{
              position: 'absolute',
              left: '16px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#9ca3af',
              zIndex: 2
            }} />
            <input
              type="text"
              value={destination}
              onChange={(e) => handleDestinationInput(e.target.value)}
              placeholder="Enter destination or say 'Hey Pi, book me a ride'"
              style={{
                width: '100%',
                padding: '14px 14px 14px 44px',
                border: `2px solid ${showSuggestions ? '#3b82f6' : '#e5e7eb'}`,
                borderRadius: showSuggestions ? '10px 10px 0 0' : '10px',
                fontSize: '14px',
                backgroundColor: '#f9fafb',
                transition: 'all 0.2s',
                outline: 'none',
                zIndex: 1
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#3b82f6';
                if (suggestions.length > 0) setShowSuggestions(true);
              }}
              onBlur={(e) => {
                setTimeout(() => setShowSuggestions(false), 200);
                e.target.style.borderColor = '#e5e7eb';
              }}
            />

            {/* Autocomplete Suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: '0',
                right: '0',
                backgroundColor: 'white',
                border: '2px solid #3b82f6',
                borderTop: 'none',
                borderRadius: '0 0 12px 12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                zIndex: 10,
                maxHeight: '200px',
                overflowY: 'auto'
              }}>
                {suggestions.map((suggestion, index) => (
                  <div
                    key={suggestion.place_id}
                    onClick={() => selectSuggestion(suggestion)}
                    style={{
                      padding: '12px 16px',
                      cursor: 'pointer',
                      borderBottom: index < suggestions.length - 1 ? '1px solid #f3f4f6' : 'none',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                  >
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}>
                      <MapPin size={16} color="#6b7280" />
                      <div>
                        <div style={{
                          fontWeight: '600',
                          color: '#1f2937',
                          fontSize: '12px'
                        }}>
                          {suggestion.main_text}
                        </div>
                        {suggestion.secondary_text && (
                          <div style={{
                            fontSize: '10px',
                            color: '#6b7280',
                            marginTop: '2px'
                          }}>
                            {suggestion.secondary_text}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div style={{ 
        height: '28vh', 
        position: 'relative', 
        backgroundColor: '#e5e7eb',
        margin: '12px 16px',
        borderRadius: '12px',
        border: '2px solid #e5e7eb',
        boxShadow: '0 3px 15px rgba(0,0,0,0.1)',
        overflow: 'hidden'
      }}>
        <div ref={mapRef} style={{ width: '100%', height: '100%', borderRadius: '12px' }} />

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
            padding: '20px',
            borderRadius: '12px'
          }}>
            <div>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🗺️</div>
              <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Loading Map...</div>
              <div style={{ fontSize: '14px', opacity: 0.8 }}>Connecting to Google Maps</div>
            </div>
          </div>
        )}

        {currentLocation && isMapLoaded && (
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
            <div style={{ fontSize: '14px', color: '#6b7280' }}>
              This should take just a moment
            </div>
          </div>
        )}
      </div>

      {/* Bottom Panel */}
      <div style={{
        backgroundColor: 'white',
        borderTopLeftRadius: '20px',
        borderTopRightRadius: '20px',
        padding: '16px 16px 16px',
        height: '40vh',
        overflow: 'auto',
        boxShadow: '0 -3px 15px rgba(0,0,0,0.1)',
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

        {/* Ride Status Bar */}
        {rideStatus !== 'idle' && (
          <div style={{
            background: rideStatus === 'completed' ? '#10b981' : '#3b82f6',
            color: 'white',
            padding: '16px',
            borderRadius: '12px',
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>
              {rideStatus === 'booking' && '🔍 Finding your driver...'}
              {rideStatus === 'confirmed' && '✅ Ride Confirmed!'}
              {rideStatus === 'in-progress' && '🚗 Your ride is on the way'}
              {rideStatus === 'completed' && '✨ Ride completed! Thank you!'}
            </div>
            {currentRide && (
              <div style={{ fontSize: '14px', opacity: 0.9 }}>
                {rideStatus === 'confirmed' && `${currentRide.driver.name} will arrive in ${currentRide.fare.estimatedTime} minutes`}
                {rideStatus === 'in-progress' && `Driver: ${currentRide.driver.name} • ${currentRide.driver.vehicle.color} ${currentRide.driver.vehicle.model}`}
                {rideStatus === 'completed' && `Total: $${currentRide.fare.total.toFixed(2)} • Paid with ${currentRide.paymentMethod.name}`}
              </div>
            )}
          </div>
        )}

        <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '24px' }}>
          Book a Ride
        </h1>

        {currentStep === 'booking' && (
          <>

            {/* Ride Options */}
            <div style={{ marginBottom: '16px' }}>
              <h3 style={{ 
                fontSize: '16px', 
                fontWeight: '700', 
                color: '#1f2937', 
                marginBottom: '12px' 
              }}>
                Choose your ride
              </h3>

              {rideOptions.map((option) => (
                <div
                  key={option.id}
                  onClick={() => {
                    setSelectedRide(option.id);
                    // Optionally update fare estimate here based on selected ride
                    // For now, fare is calculated based on distance/time, not ride type directly
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px',
                    border: `2px solid ${selectedRide === option.id ? '#3b82f6' : '#e5e7eb'}`,
                    borderRadius: '10px',
                    marginBottom: '8px',
                    cursor: 'pointer',
                    backgroundColor: selectedRide === option.id ? '#eff6ff' : 'white',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ 
                      fontSize: '26px',
                      filter: selectedRide === option.id ? 'brightness(1.1)' : 'brightness(0.9)'
                    }}>
                      {option.icon}
                    </div>
                    <div>
                      <div style={{ 
                        fontWeight: '600', 
                        color: '#1f2937',
                        fontSize: '15px',
                        marginBottom: '1px'
                      }}>
                        {option.name}
                      </div>
                      <div style={{ 
                        fontSize: '12px', 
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
                      fontSize: '16px'
                    }}>
                      {formatPrice(option.price)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Schedule Toggle */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '12px',
              padding: '10px 12px',
              backgroundColor: '#f8fafc',
              borderRadius: '10px',
              border: '2px solid #e2e8f0'
            }}>
              <input
                type="checkbox"
                id="scheduleToggle"
                checked={isScheduled}
                onChange={handleScheduleToggle}
                style={{
                  width: '20px',
                  height: '20px',
                  accentColor: '#3b82f6'
                }}
              />
              <label htmlFor="scheduleToggle" style={{
                fontSize: '15px',
                fontWeight: '600',
                color: '#1f2937',
                cursor: 'pointer'
              }}>
                Schedule this ride for later
              </label>
            </div>

            {/* Schedule Options */}
            {isScheduled && (
              <div style={{
                backgroundColor: '#eff6ff',
                padding: '14px',
                borderRadius: '12px',
                marginBottom: '14px',
                border: '2px solid #3b82f6'
              }}>
                <h4 style={{
                  fontSize: '16px',
                  fontWeight: '700',
                  color: '#1f2937',
                  marginBottom: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  📅 Schedule Your Ride
                </h4>

                {/* Calendar Picker */}
                <div style={{ marginBottom: '16px' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '12px'
                  }}>
                    Select Date
                  </label>
                  {renderCalendar()}
                </div>

                {/* Time Slot Picker */}
                {selectedCalendarDate && (
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#374151',
                      marginBottom: '12px'
                    }}>
                      Available Time Slots
                    </label>
                    <div style={{
                      maxHeight: '180px',
                      overflowY: 'auto',
                      backgroundColor: 'white',
                      borderRadius: '12px',
                      padding: '12px',
                      border: '2px solid #e5e7eb',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                      position: 'relative',
                      zIndex: 1
                    }}>
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
                        gap: '6px'
                      }}>
                        {timeSlots.slice(0, 32).map((timeSlot, index) => (
                          <button
                            key={index}
                            onClick={() => handleTimeSlotSelect(timeSlot)}
                            style={{
                              padding: '10px 6px',
                              border: `2px solid ${selectedTimeSlot === timeSlot ? '#3b82f6' : '#e5e7eb'}`,
                              borderRadius: '6px',
                              backgroundColor: selectedTimeSlot === timeSlot ? '#3b82f6' : 'white',
                              color: selectedTimeSlot === timeSlot ? 'white' : '#1f2937',
                              fontSize: '11px',
                              fontWeight: '600',
                              cursor: 'pointer',
                              transition: 'all 0.15s',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              minHeight: '36px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                            onMouseEnter={(e) => {
                              if (selectedTimeSlot !== timeSlot) {
                                e.currentTarget.style.backgroundColor = '#f3f4f6';
                                e.currentTarget.style.transform = 'scale(1.02)';
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (selectedTimeSlot !== timeSlot) {
                                e.currentTarget.style.backgroundColor = 'white';
                                e.currentTarget.style.transform = 'scale(1)';
                              }
                            }}
                          >
                            {timeSlot}
                          </button>
                        ))}
                      </div>
                      {timeSlots.length > 32 && (
                        <div style={{
                          textAlign: 'center',
                          marginTop: '8px',
                          fontSize: '11px',
                          color: '#6b7280',
                          padding: '4px',
                          backgroundColor: '#f8fafc',
                          borderRadius: '4px'
                        }}>
                          Showing next 32 slots • Scroll for more
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Recurring Options */}
                {selectedTimeSlot && (
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#374151',
                      marginBottom: '8px'
                    }}>
                      Repeat Options
                    </label>
                    <select
                      value={recurringType}
                      onChange={(e) => setRecurringType(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '14px',
                        backgroundColor: 'white',
                        fontWeight: '500'
                      }}
                    >
                      <option value="none">One-time ride</option>
                      <option value="daily">Daily (same time)</option>
                      <option value="weekly">Weekly (same day & time)</option>
                      <option value="weekdays">Weekdays only</option>
                      <option value="weekends">Weekends only</option>
                      <option value="custom">Custom schedule</option>
                    </select>
                  </div>
                )}

                {/* Schedule Summary */}
                {selectedCalendarDate && selectedTimeSlot && (
                  <div style={{
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    padding: '16px',
                    borderRadius: '12px',
                    border: '2px solid #10b981'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '8px'
                    }}>
                      <span style={{ fontSize: '20px' }}>✅</span>
                      <span style={{
                        fontSize: '16px',
                        fontWeight: '700',
                        color: '#1f2937'
                      }}>
                        Ride Scheduled
                      </span>
                    </div>
                    <div style={{
                      fontSize: '14px',
                      color: '#059669',
                      fontWeight: '600',
                      marginBottom: '8px'
                    }}>
                      📅 {selectedCalendarDate.toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </div>
                    <div style={{
                      fontSize: '14px',
                      color: '#059669',
                      fontWeight: '600',
                      marginBottom: '8px'
                    }}>
                      🕐 {selectedTimeSlot}
                    </div>
                    {recurringType !== 'none' && (
                      <div style={{
                        fontSize: '12px',
                        color: '#6b7280',
                        marginTop: '8px'
                      }}>
                        🔄 Repeats: {recurringType.charAt(0).toUpperCase() + recurringType.slice(1)}
                      </div>
                    )}
                    <div style={{
                      fontSize: '12px',
                      color: '#6b7280',
                      marginTop: '8px',
                      padding: '8px',
                      backgroundColor: 'rgba(59, 130, 246, 0.1)',
                      borderRadius: '6px'
                    }}>
                      💡 We'll send you a notification 15 minutes before your scheduled pickup time.
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Payment Method Selection */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px',
                backgroundColor: '#f8fafc',
                borderRadius: '10px',
                border: '2px solid #e2e8f0',
                cursor: 'pointer'
              }}
              onClick={() => setShowPaymentMethods(!showPaymentMethods)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '20px' }}>
                    {paymentMethods.find(p => p.id === selectedPaymentMethod?.id)?.icon}
                  </span>
                  <div>
                    <div style={{ fontWeight: '600', color: '#1f2937', fontSize: '14px' }}>
                      {paymentMethods.find(p => p.id === selectedPaymentMethod?.id)?.name} {paymentMethods.find(p => p.id === selectedPaymentMethod?.id)?.details}
                    </div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>
                      Default payment method
                    </div>
                  </div>
                </div>
                <div style={{ transform: showPaymentMethods ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>
                  ⌄
                </div>
              </div>

              {/* Payment Methods Dropdown */}
              {showPaymentMethods && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: '0',
                  right: '0',
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                  zIndex: 20,
                  margin: '8px 0',
                  overflow: 'hidden',
                  border: '2px solid #e5e7eb'
                }}>
                  {paymentMethods.map((method) => (
                    <div
                      key={method.id}
                      onClick={() => {
                        setSelectedPaymentMethod(method); // Store the whole object
                        setShowPaymentMethods(false);
                      }}
                      style={{
                        padding: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        cursor: 'pointer',
                        borderBottom: '1px solid #f3f4f6',
                        backgroundColor: selectedPaymentMethod?.id === method.id ? '#eff6ff' : 'white'
                      }}
                    >
                      <span style={{ fontSize: '20px' }}>{method.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: '600', color: '#1f2937', fontSize: '14px' }}>
                          {method.name} {method.details}
                        </div>
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>
                          {method.type === 'credit' ? 'Credit Card' : 
                           method.type === 'apple_pay' ? 'Apple Pay' :
                           method.type === 'google_pay' ? 'Google Pay' : 'PayPal'}
                        </div>
                      </div>
                      {method.isDefault && (
                        <div style={{
                          fontSize: '10px',
                          backgroundColor: '#10b981',
                          color: 'white',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          fontWeight: '600'
                        }}>
                          DEFAULT
                        </div>
                      )}
                    </div>
                  ))}
                  <div style={{
                    padding: '14px',
                    textAlign: 'center',
                    backgroundColor: '#f8fafc',
                    cursor: 'pointer'
                  }}>
                    <span style={{ color: '#3b82f6', fontWeight: '600', fontSize: '14px' }}>
                      ➕ Add New Payment Method
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Fare Estimate */}
            {fareEstimate && rideStatus === 'booking' && (
              <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '20px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                marginTop: '20px'
              }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
                  💰 Fare Estimate
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Base fare</span>
                    <span>${fareEstimate.baseFare.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Distance ({fareEstimate.distance.toFixed(1)} mi)</span>
                    <span>${fareEstimate.distanceFare.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Time ({fareEstimate.estimatedTime} min)</span>
                    <span>${fareEstimate.timeFare.toFixed(2)}</span>
                  </div>
                  {fareEstimate.surgePricing > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#f59e0b' }}>
                      <span>Surge pricing</span>
                      <span>+${fareEstimate.surgePricing.toFixed(2)}</span>
                    </div>
                  )}
                  <div style={{
                    borderTop: '1px solid #e5e7eb',
                    paddingTop: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '18px',
                    fontWeight: '600'
                  }}>
                    <span>Total</span>
                    <span>${fareEstimate.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Method Display */}
            {selectedPaymentMethod && (
              <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '16px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                marginTop: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <span style={{ fontSize: '24px' }}>{selectedPaymentMethod.icon}</span>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '16px' }}>
                    {selectedPaymentMethod.name}
                  </div>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>
                    {selectedPaymentMethod.details}
                  </div>
                </div>
              </div>
            )}

            {rideStatus === 'idle' && (
              <button
                onClick={handleBookRide}
                disabled={!pickup || !destination}
                style={{
                  width: '100%',
                  background: (!pickup || !destination) ? '#9ca3af' : '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '16px',
                  fontSize: '18px',
                  fontWeight: '600',
                  cursor: (!pickup || !destination) ? 'not-allowed' : 'pointer',
                  marginTop: '20px'
                }}
              >
                Book Ride Now
              </button>
            )}

            {rideStatus === 'confirmed' && (
              <div style={{ marginTop: '20px', display: 'flex', gap: '12px' }}>
                <button
                  onClick={cancelRide}
                  style={{
                    flex: 1,
                    background: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '16px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Cancel Ride
                </button>
                <button
                  onClick={() => alert('Contacting driver...')} // Placeholder action
                  style={{
                    flex: 1,
                    background: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '16px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Contact Driver
                </button>
              </div>
            )}

            {rideStatus === 'in-progress' && (
              <button
                onClick={completeRide}
                style={{
                  width: '100%',
                  background: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '16px',
                  fontSize: '18px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  marginTop: '20px'
                }}
              >
                Mark as Completed
              </button>
            )}
          </>
        )}

        {currentStep === 'matched' && rideData && !rideData.scheduled && (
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
              fontSize: '36px',
              animation: 'pulse 2s infinite'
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

              {/* Real-time ETA Display */}
              <div style={{
                background: realTimeETA && realTimeETA <= 1 
                  ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
                  : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                padding: '12px 16px',
                borderRadius: '8px',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{ fontSize: '14px', opacity: 0.9 }}>
                  {realTimeETA && realTimeETA <= 1 ? 'Driver Arriving!' : 'Arriving in'}
                </div>
                <div style={{ fontSize: '32px', fontWeight: '700' }}>
                  {realTimeETA !== null ? realTimeETA : rideData.eta} min
                </div>
                {driverLocation && (
                  <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '4px' }}>
                    Speed: {driverLocation.speed.toFixed(0)} mph • Distance updating...
                  </div>
                )}

                {/* Animated progress bar */}
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  height: '3px',
                  background: 'rgba(255,255,255,0.3)',
                  width: `${Math.max(10, 100 - (realTimeETA || rideData.eta) * 10)}%`,
                  transition: 'width 2s ease-in-out'
                }} />
              </div>

              {/* Live tracking info */}
              {driverLocation && (
                <div style={{
                  marginTop: '16px',
                  padding: '12px',
                  backgroundColor: '#eff6ff',
                  borderRadius: '8px',
                  border: '2px solid #3b82f6'
                }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937', marginBottom: '8px' }}>
                    📍 Live Tracking Active
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>
                    Your driver's location is being tracked in real-time. You'll get notified when they arrive.
                  </div>
                </div>
              )}
            </div>

            {/* Enhanced action buttons */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <button 
                onClick={() => setShowMessaging(true)}
                style={{
                  flex: 1,
                  background: '#f1f5f9',
                  color: '#475569',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '14px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  position: 'relative'
                }}
              >
                <MessageCircle size={18} />
                Message
                {messages.length > 0 && (
                  <div style={{
                    position: 'absolute',
                    top: '6px',
                    right: '6px',
                    backgroundColor: '#ef4444',
                    color: 'white',
                    borderRadius: '50%',
                    width: '20px',
                    height: '20px',
                    fontSize: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {messages.length}
                  </div>
                )}
              </button>
              <button 
                onClick={() => alert('Calling ' + rideData.driver + '...')}
                style={{
                  flex: 1,
                  background: '#f1f5f9',
                  color: '#475569',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '14px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <Phone size={18} />
                Call
              </button>
              <button
                onClick={() => {
                  const shareText = `I'm taking a ride with ${rideData.driver} (${rideData.vehicle}, ${rideData.plate}). Track my trip: [Live Location]`;
                  if (navigator.share) {
                    navigator.share({
                      title: 'My Ride Status',
                      text: shareText,
                      url: window.location.href
                    });
                  } else {
                    navigator.clipboard.writeText(shareText);
                    alert('Ride details copied to clipboard!');
                  }
                }}
                style={{
                  flex: 1,
                  background: '#f1f5f9',
                  color: '#475569',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '14px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                📤 Share
              </button>
            </div>

            <button
              onClick={() => {
                if (confirm('Are you sure you want to cancel this ride? Your driver is already on the way.')) {
                  setCurrentStep('booking');
                  if (driverTrackingLine) {
                    driverTrackingLine.setMap(null);
                  }
                }
              }}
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

        {currentStep === 'pickup' && rideData && (
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              fontSize: '36px',
              animation: 'bounce 2s infinite'
            }}>
              👋
            </div>

            <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1f2937', marginBottom: '8px' }}>
              Driver is Here!
            </h2>

            <p style={{ color: '#6b7280', marginBottom: '24px' }}>
              {rideData.driver} has arrived at your pickup location
            </p>

            <div style={{
              background: '#fef3c7',
              borderRadius: '16px',
              padding: '20px',
              marginBottom: '24px',
              border: '2px solid #fbbf24'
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
                background: '#f59e0b',
                color: 'white',
                padding: '12px 16px',
                borderRadius: '8px',
                textAlign: 'center',
                marginBottom: '16px'
              }}>
                <div style={{ fontSize: '14px', opacity: 0.9 }}>
                  Look for your driver
                </div>
                <div style={{ fontSize: '20px', fontWeight: '700' }}>
                  At pickup location now
                </div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                fontSize: '14px'
              }}>
                <div style={{
                  background: 'rgba(251, 191, 36, 0.2)',
                  padding: '12px',
                  borderRadius: '8px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontWeight: '600', color: '#1f2937' }}>Vehicle</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>{rideData.vehicle}</div>
                </div>
                <div style={{
                  background: 'rgba(251, 191, 36, 0.2)',
                  padding: '12px',
                  borderRadius: '8px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontWeight: '600', color: '#1f2937' }}>Plate</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>{rideData.plate}</div>
                </div>
              </div>
            </div>

            {/* Enhanced action buttons for pickup */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <button 
                onClick={() => alert('Calling ' + rideData.driver + '...')}
                style={{
                  flex: 1,
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '14px',
                  fontSize: '14px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <Phone size={18} />
                Call Driver
              </button>
              <button 
                onClick={() => setShowMessaging(true)}
                style={{
                  flex: 1,
                  background: '#f1f5f9',
                  color: '#475569',
                  border: '2px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '14px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <MessageCircle size={18} />
                Message
              </button>
            </div>

            <button
              onClick={() => {
                setCurrentStep('riding');
                showNotification('🚗 Have a safe trip!', 'success');
              }}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                padding: '16px',
                fontSize: '16px',
                fontWeight: '700',
                cursor: 'pointer',
                marginBottom: '12px'
              }}
            >
              🚗 Start Trip
            </button>

            <button
              onClick={() => {
                if (confirm('Are you sure you want to cancel? Your driver is already here.')) {
                  setCurrentStep('booking');
                  if (driverTrackingLine) {
                    driverTrackingLine.setMap(null);
                  }
                }
              }}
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

        {currentStep === 'riding' && rideData && (
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              fontSize: '36px',
              animation: 'pulse 2s infinite'
            }}>
              🚗
            </div>

            <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1f2937', marginBottom: '8px' }}>
              Enjoy Your Ride!
            </h2>

            <p style={{ color: '#6b7280', marginBottom: '24px' }}>
              On the way to your destination
            </p>

            <div style={{
              background: '#eff6ff',
              borderRadius: '16px',
              padding: '20px',
              marginBottom: '24px',
              border: '2px solid #3b82f6'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{ fontSize: '24px' }}>🎯</div>
                <div style={{ flex: 1, textAlign: 'left' }}>
                  <div style={{ fontWeight: '600', fontSize: '16px', color: '#1f2937' }}>
                    Destination
                  </div>
                  <div style={{ fontSize: '14px', color: '#3b82f6' }}>
                    {destination.length > 30 ? destination.substring(0, 30) + '...' : destination}
                  </div>
                </div>
              </div>

              <div style={{
                background: '#3b82f6',
                color: 'white',
                padding: '12px 16px',
                borderRadius: '8px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '14px', opacity: 0.9 }}>
                  Estimated Arrival
                </div>
                <div style={{ fontSize: '24px', fontWeight: '700' }}>
                  12 min
                </div>
              </div>
            </div>

            {/* Trip actions */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <button 
                onClick={() => setShowMessaging(true)}
                style={{
                  flex: 1,
                  background: '#f1f5f9',
                  color: '#475569',
                  border: '2px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '14px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <MessageCircle size={18} />
                Message
              </button>
              <button
                onClick={() => setShowEmergencyPanel(true)}
                style={{
                  flex: 1,
                  background: '#fef2f2',
                  color: '#dc2626',
                  border: '2px solid #fecaca',
                  borderRadius: '12px',
                  padding: '14px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                🆘 Emergency
              </button>
              <button
                onClick={() => {
                  const shareText = `I'm in a ride with ${rideData.driver}. Following my trip to ${destination}. ETA: 12 min`;
                  if (navigator.share) {
                    navigator.share({
                      title: 'My Trip Status',
                      text: shareText,
                      url: window.location.href
                    });
                  } else {
                    navigator.clipboard.writeText(shareText);
                    alert('Trip details copied to clipboard!');
                  }
                }}
                style={{
                  flex: 1,
                  background: '#f1f5f9',
                  color: '#475569',
                  border: '2px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '14px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                📤 Share
              </button>
            </div>

            <button
              onClick={() => {
                setCurrentStep('completed');
                setShowTipSelection(true);
                showNotification('🎉 Trip completed successfully!', 'success');
              }}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                padding: '16px',
                fontSize: '16px',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              🎯 Complete Trip
            </button>
          </div>
        )}

        {currentStep === 'completed' && rideData && (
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
              ✅
            </div>

            <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1f2937', marginBottom: '8px' }}>
              Trip Completed!
            </h2>

            <p style={{ color: '#6b7280', marginBottom: '24px' }}>
              Thanks for riding with RideFlow
            </p>

            {/* Enhanced Trip Summary */}
            <div style={{
              background: '#f0fdf4',
              borderRadius: '16px',
              padding: '20px',
              marginBottom: '24px',
              border: '2px solid #bbf7d0'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1f2937', marginBottom: '16px' }}>
                Trip Summary
              </h3>

              <div style={{ fontSize: '14px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#6b7280' }}>Base fare:</span>
                  <span>${fareBreakdown?.baseFare.toFixed(2) || '3.50'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#6b7280' }}>Distance (3.2 mi):</span>
                  <span>${fareBreakdown?.distance.toFixed(2) || '8.00'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#6b7280' }}>Time (18 min):</span>
                  <span>${fareBreakdown?.time.toFixed(2) || '4.50'}</span>
                </div>
                {fareBreakdown?.surge > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#f59e0b' }}>
                    <span style={{ color: '#6b7280' }}>Peak hours:</span>
                    <span>${fareBreakdown.surge.toFixed(2)}</span>
                  </div>
                )}
                <hr style={{ margin: '12px 0', border: '1px solid #bbf7d0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '16px' }}>
                  <span>Subtotal:</span>
                  <span>${fareBreakdown?.total.toFixed(2) || '18.75'}</span>
                </div>

                {selectedTip > 0 && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                      <span style={{ color: '#6b7280' }}>Tip ({selectedTip}%):</span>
                      <span>${((fareBreakdown?.total || 18.75) * selectedTip / 100).toFixed(2)}</span>
                    </div>
                    <hr style={{ margin: '12px 0', border: '1px solid #bbf7d0' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '18px', color: '#059669' }}>
                      <span>Total:</span>
                      <span>${((fareBreakdown?.total || 18.75) * (1 + selectedTip / 100)).toFixed(2)}</span>
                    </div>
                  </>
                )}
              </div>

              <div style={{
                background: 'rgba(16, 185, 129, 0.1)',
                padding: '12px',
                borderRadius: '8px',
                fontSize: '12px',
                color: '#059669'
              }}>
                💳 Charged to {paymentMethods.find(p => p.id === selectedPaymentMethod?.id)?.name} {paymentMethods.find(p => p.id === selectedPaymentMethod?.id)?.details}
              </div>
            </div>

            {/* Rate Your Driver */}
            <div style={{
              background: '#f8fafc',
              borderRadius: '16px',
              padding: '20px',
              marginBottom: '24px',
              border: '2px solid #e2e8f0'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1f2937', marginBottom: '16px' }}>
                Rate Your Driver
              </h3>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  background: '#e5e7eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px'
                }}>
                  👨‍💼
                </div>
                <div>
                  <div style={{ fontWeight: '600', color: '#1f2937' }}>{rideData?.driver}</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>{rideData?.vehicle}</div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '16px' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => {
                      // Handle rating
                      showNotification(`⭐ Rated ${star} stars!`, 'success');
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      fontSize: '32px',
                      cursor: 'pointer',
                      opacity: 0.3,
                      transition: 'opacity 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                    onMouseLeave={(e) => e.currentTarget.style.opacity = '0.3'}
                  >
                    ⭐
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <button
                onClick={() => {
                  // Add to ride history
                  const newRide: RideHistoryItem = {
                    id: `ride_${Date.now()}`,
                    destination,
                    pickup: 'Current Location',
                    date: new Date().toISOString().split('T')[0],
                    time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                    fare: (fareBreakdown?.total || 18.75) * (1 + selectedTip / 100),
                    driver: rideData.driver,
                    rating: 5.0,
                    status: 'completed'
                  };
                  setRideHistory([newRide, ...rideHistory]);

                  // Download receipt
                  const receiptData = `
RideFlow Receipt
================
Date: ${newRide.date} ${newRide.time}
Driver: ${rideData.driver}
Vehicle: ${rideData.vehicle} (${rideData.plate})
From: ${newRide.pickup}
To: ${destination}
Distance: 3.2 miles
Duration: 18 minutes

Fare Breakdown:
Base fare: $${fareBreakdown?.baseFare.toFixed(2) || '3.50'}
Distance: $${fareBreakdown?.distance.toFixed(2) || '8.00'}
Time: $${fareBreakdown?.time.toFixed(2) || '4.50'}
${fareBreakdown?.surge > 0 ? `Peak hours: $${fareBreakdown.surge.toFixed(2)}\n` : ''}
Subtotal: $${fareBreakdown?.total.toFixed(2) || '18.75'}
${selectedTip > 0 ? `Tip (${selectedTip}%): $${((fareBreakdown?.total || 18.75) * selectedTip / 100).toFixed(2)}\n` : ''}
Total: $${((fareBreakdown?.total || 18.75) * (1 + selectedTip / 100)).toFixed(2)}

Payment: ${paymentMethods.find(p => p.id === selectedPaymentMethod?.id)?.name} ${paymentMethods.find(p => p.id === selectedPaymentMethod?.id)?.details}

Thank you for riding with RideFlow!
                  `;

                  const blob = new Blob([receiptData], { type: 'text/plain' });
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `RideFlow_Receipt_${newRide.date}_${newRide.time.replace(':', '')}.txt`;
                  a.click();
                  window.URL.revokeObjectURL(url);

                  showNotification('📧 Receipt downloaded!', 'success');
                }}
                style={{
                  flex: 1,
                  background: '#f1f5f9',
                  color: '#475569',
                  border: '2px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '14px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                📧 Receipt
              </button>
              <button
                onClick={() => {
                  setDestination(destination);
                  setCurrentStep('booking');
                  setRideData(null);
                  showNotification('🔄 Ready to book another ride!', 'info');
                }}
                style={{
                  flex: 1,
                  background: '#f1f5f9',
                  color: '#475569',
                  border: '2px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '14px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                🔄 Repeat
              </button>
            </div>

            <button
              onClick={() => {
                setCurrentStep('booking');
                setIsScheduled(false);
                setScheduleDate('');
                setScheduleTime('');
                setRecurringType('none');
                showNotification('✅ Ready to book another ride!', 'info');
              }}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                padding: '16px',
                fontSize: '16px',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              🏠 Book Another Ride
            </button>
          </div>
        )}

        {currentStep === 'scheduled' && rideData && (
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
              📅
            </div>

            <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1f2937', marginBottom: '8px' }}>
              Ride Scheduled!
            </h2>

            <p style={{ color: '#6b7280', marginBottom: '24px' }}>
              We'll find you a driver 15 minutes before your scheduled time
            </p>

            <div style={{
              background: '#f0fdf4',
              borderRadius: '16px',
              padding: '20px',
              marginBottom: '24px',
              border: '2px solid #bbf7d0'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{ fontSize: '24px' }}>🕐</div>
                <div style={{ flex: 1, textAlign: 'left' }}>
                  <div style={{ fontWeight: '600', fontSize: '16px', color: '#1f2937' }}>
                    Scheduled for
                  </div>
                  <div style={{ fontSize: '14px', color: '#059669', fontWeight: '600' }}>
                    {rideData.scheduleDateTime}
                  </div>
                  {rideData.recurring && (
                    <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
                      🔄 Repeats: {rideData.recurring.charAt(0).toUpperCase() + rideData.recurring.slice(1)}
                    </div>
                  )}
                </div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                fontSize: '14px'
              }}>
                <div style={{
                  background: 'rgba(16, 185, 129, 0.1)',
                  padding: '12px',
                  borderRadius: '8px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontWeight: '600', color: '#1f2937' }}>Pickup</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Current Location</div>
                </div>
                <div style={{
                  background: 'rgba(16, 185, 129, 0.1)',
                  padding: '12px',
                  borderRadius: '8px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontWeight: '600', color: '#1f2937' }}>Destination</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>
                    {destination.length > 20 ? destination.substring(0, 20) + '...' : destination}
                  </div>
                </div>
              </div>

              <div style={{
                marginTop: '16px',
                padding: '12px',
                background: 'rgba(59, 130, 246, 0.1)',
                borderRadius: '8px',
                fontSize: '13px',
                color: '#1e40af'
              }}>
                💡 <strong>Reminder:</strong> You'll receive a notification 15 minutes before your scheduled pickup time. 
                A driver will be automatically assigned and you can track them in real-time.
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <button 
                onClick={() => {
                  setCurrentStep('booking');
                  setIsScheduled(false);
                  setScheduleDate('');
                  setScheduleTime('');
                  setRecurringType('none');
                }}
                style={{
                  flex: 1,
                  background: '#f1f5f9',
                  color: '#475569',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '14px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                ✏️ Edit Schedule
              </button>
              <button style={{
                flex: 1,
                background: '#f1f5f9',
                color: '#475569',
                border: 'none',
                borderRadius: '12px',
                padding: '14px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}>
                📋 View All Scheduled
              </button>
            </div>

            <button
              onClick={() => {
                setCurrentStep('booking');
                setIsScheduled(false);
                setScheduleDate('');
                setScheduleTime('');
                setRecurringType('none');
                setDestination('');
              }}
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
              Cancel Scheduled Ride
            </button>
          </div>
        )}
      </div>

      {/* Ride History Modal */}
      {showRideHistory && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '24px',
            width: '90%',
            maxWidth: '400px',
            maxHeight: '70vh',
            overflow: 'auto'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1f2937', margin: 0 }}>
                📋 Ride History
              </h3>
              <button
                onClick={() => setShowRideHistory(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                ×
              </button>
            </div>

            <div>
              {rideHistory.map((ride) => (
                <div key={ride.id} style={{
                  padding: '16px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  marginBottom: '12px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div style={{ fontWeight: '600', color: '#1f2937', fontSize: '15px' }}>
                      {ride.destination.split(',')[0]}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '700', color: '#10b981' }}>
                      ${ride.fare.toFixed(2)}
                    </div>
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>
                    {ride.date} • {ride.time} • {ride.driver}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Star size={14} fill="#fbbf24" color="#fbbf24" />
                      <span style={{ fontSize: '12px', color: '#6b7280' }}>{ride.rating}</span>
                    </div>
                    <button
                      onClick={() => {
                        setDestination(ride.destination);
                        setShowRideHistory(false);
                      }}
                      style={{
                        marginLeft: 'auto',
                        backgroundColor: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '4px 8px',
                        fontSize: '11px',
                        fontWeight: '600',
                        cursor: 'pointer'
                      }}
                    >
                      Repeat Ride
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Emergency Panel */}
      {showEmergencyPanel && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '24px',
            width: '90%',
            maxWidth: '400px'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#dc2626', margin: 0 }}>
                🆘 Emergency
              </h3>
              <button
                onClick={() => setShowEmergencyPanel(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                ×
              </button>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <button
                onClick={() => {
                  alert('🚨 Emergency services contacted! Help is on the way.');
                  setShowEmergencyPanel(false);
                }}
                style={{
                  width: '100%',
                  backgroundColor: '#dc2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '16px',
                  fontSize: '16px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  marginBottom: '12px'
                }}
              >
                🚨 Call Emergency Services
              </button>

              <button
                onClick={() => {
                  const message = `Emergency! I'm in a ride and need help. My location: [Current GPS Location]. Driver: ${rideData?.driver || 'Unknown'}`;
                  if (navigator.share) {
                    navigator.share({
                      title: 'Emergency Alert',
                      text: message
                    });
                  } else {
                    navigator.clipboard.writeText(message);
                    alert('Emergency message copied to clipboard!');
                  }
                }}
                style={{
                  width: '100%',
                  backgroundColor: '#f59e0b',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '16px',
                  fontSize: '16px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                📤 Alert Emergency Contact
              </button>
            </div>

            <div style={{
              backgroundColor: '#fef2f2',
              padding: '16px',
              borderRadius: '8px',
              fontSize: '14px',
              color: '#7f1d1d'
            }}>
              <strong>Important:</strong> Only use emergency features for real emergencies. 
              Your location will be shared with emergency services and your emergency contacts.
            </div>
          </div>
        </div>
      )}

      {/* Messaging Interface */}
      {showMessaging && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            width: '90%',
            maxWidth: '400px',
            height: '500px',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '16px',
              borderBottom: '2px solid #e5e7eb'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1f2937', margin: 0 }}>
                💬 Chat with {rideData?.driver || 'Driver'}
              </h3>
              <button
                onClick={() => setShowMessaging(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                ×
              </button>
            </div>

            <div style={{
              flex: 1,
              padding: '16px',
              overflowY: 'auto'
            }}>
              {messages.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  color: '#6b7280',
                  marginTop: '50px'
                }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>💬</div>
                  <div>No messages yet</div>
                  <div style={{ fontSize: '14px', marginTop: '8px' }}>
                    Send a message to your driver!
                  </div>
                </div>
              ) : (
                messages.map((msg, index) => (
                  <div key={index} style={{
                    marginBottom: '12px',
                    display: 'flex',
                    justifyContent: msg.sender === 'rider' ? 'flex-end' : 'flex-start'
                  }}>
                    <div style={{
                      maxWidth: '70%',
                      padding: '12px',
                      borderRadius: '12px',
                      backgroundColor: msg.sender === 'rider' ? '#3b82f6' : '#f1f5f9',
                      color: msg.sender === 'rider' ? 'white' : '#1f2937'
                    }}>
                      {msg.text}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div style={{
              padding: '16px',
              borderTop: '2px solid #e5e7eb'
            }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => {
                    setMessages([...messages, { sender: 'rider', text: "I'm waiting at the pickup location" }]);
                  }}
                  style={{
                    flex: 1,
                    backgroundColor: '#f1f5f9',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '8px',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  I'm here
                </button>
                <button
                  onClick={() => {
                    setMessages([...messages, { sender: 'rider', text: "Running 2 minutes late" }]);
                  }}
                  style={{
                    flex: 1,
                    backgroundColor: '#f1f5f9',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '8px',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  Running late
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tip Selection Modal */}
      {showTipSelection && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '24px',
            width: '90%',
            maxWidth: '400px'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1f2937', margin: 0 }}>
                💰 Add Tip
              </h3>
              <button
                onClick={() => setShowTipSelection(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                ×
              </button>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  background: '#e5e7eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px'
                }}>
                  👨‍💼
                </div>
                <div>
                  <div style={{ fontWeight: '600', color: '#1f2937' }}>{rideData?.driver}</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Great service deserves a tip!</div>
                </div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '8px',
                marginBottom: '16px'
              }}>
                {[15, 18, 20, 25].map((tip) => (
                  <button
                    key={tip}
                    onClick={() => setSelectedTip(tip)}
                    style={{
                      padding: '12px 8px',
                      border: `2px solid ${selectedTip === tip ? '#10b981' : '#e5e7eb'}`,
                      borderRadius: '8px',
                      backgroundColor: selectedTip === tip ? '#10b981' : 'white',
                      color: selectedTip === tip ? 'white' : '#1f2937',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      textAlign: 'center'
                    }}
                  >
                    {tip}%
                  </button>
                ))}
              </div>

              <button
                onClick={() => setSelectedTip(0)}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: `2px solid ${selectedTip === 0 ? '#6b7280' : '#e5e7eb'}`,
                  borderRadius: '8px',
                  backgroundColor: selectedTip === 0 ? '#6b7280' : 'white',
                  color: selectedTip === 0 ? 'white' : '#6b7280',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  marginBottom: '16px'
                }}
              >
                No Tip
              </button>

              {selectedTip > 0 && (
                <div style={{
                  background: '#f0fdf4',
                  padding: '12px',
                  borderRadius: '8px',
                  border: '2px solid #bbf7d0',
                  fontSize: '14px',
                  color: '#059669'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Trip total:</span>
                    <span>${fareBreakdown?.total.toFixed(2) || '18.75'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Tip ({selectedTip}%):</span>
                    <span>${((fareBreakdown?.total || 18.75) * selectedTip / 100).toFixed(2)}</span>
                  </div>
                  <hr style={{ margin: '8px 0', border: '1px solid #bbf7d0' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700' }}>
                    <span>Total:</span>
                    <span>${((fareBreakdown?.total || 18.75) * (1 + selectedTip / 100)).toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => {
                setShowTipSelection(false);
                showNotification(`💰 ${selectedTip > 0 ? `${selectedTip}% tip added!` : 'No tip added'}`, 'success');
              }}
              style={{
                width: '100%',
                backgroundColor: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                padding: '16px',
                fontSize: '16px',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              {selectedTip > 0 ? `Add ${selectedTip}% Tip` : 'Continue Without Tip'}
            </button>
          </div>
        </div>
      )}

      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
          }

          @keyframes bounce {
            0%, 20%, 53%, 80%, 100% {
              transform: translate3d(0,0,0);
            }
            40%, 43% {
              transform: translate3d(0, -8px, 0);
            }
            70% {
              transform: translate3d(0, -4px, 0);
            }
            90% {
              transform: translate3d(0, -2px, 0);
            }
          }

          @keyframes slideUp {
            from {
              opacity: 1;
              transform: translateX(-50%) translateY(0);
            }
            to {
              opacity: 0;
              transform: translateX(-50%) translateY(-20px);
            }
          }
        `}
      </style>
    </div>
  );
}