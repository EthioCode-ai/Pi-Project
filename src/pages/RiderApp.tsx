import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Clock, Phone, MessageCircle, Star, User, CreditCard, Menu, Search, Mic, Volume2 } from 'lucide-react';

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
    plate?: string; // Added plate for completeness
  };
  rating: number;
  photo?: string;
  phone?: string;
}

// Interface for messages
interface Message {
  id: string;
  rideId: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  text: string;
  timestamp: string;
}

// Interface for Location coordinates
interface Location {
  lat: number;
  lng: number;
}


// Mock data and state for real-time features
const authToken = localStorage.getItem('authToken'); // Assume you have a way to get auth token
const getUserIdFromToken = (token: string | null) => token ? token.split('.')[0] : 'user_123'; // Mock function

export default function RiderApp() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [destination, setDestination] = useState<string>('');
  const [destinationCoords, setDestinationCoords] = useState<Location | null>(null);
  const [selectedRide, setSelectedRide] = useState<string>('standard');
  const [currentStep, setCurrentStep] = useState<'booking' | 'searching' | 'matched' | 'pickup' | 'riding' | 'completed'>('booking');
  const [currentRide, setCurrentRide] = useState<any>(null); // Stores details of the current ride
  const [fareEstimate, setFareEstimate] = useState<any>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [pickupMarker, setPickupMarker] = useState<any>(null);
  const [driverMarker, setDriverMarker] = useState<any>(null); // State for the driver's marker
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
  const [isVoiceActive, setIsVoiceActive] = useState(false); // State for voice input activation
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);
  const [fareBreakdown, setFareBreakdown] = useState<any>(null); // For completed ride summary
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
  const [showMessaging, setShowMessaging] = useState(false); // Main toggle for messaging panel
  const [showMessagePanel, setShowMessagePanel] = useState(false); // Toggle for the chat window itself
  const [messages, setMessages] = useState<any[]>([]); // Mock messages for chat
  const [rideMessages, setRideMessages] = useState<Message[]>([]); // Real messages for a specific ride
  const [newMessage, setNewMessage] = useState(''); // Input for sending new messages
  const [pickup, setPickup] = useState<Location | null>(null);
  const [rideStatus, setRideStatus] = useState<'idle' | 'booking' | 'confirmed' | 'in-progress' | 'completed'>('idle');
  const [selectedDriver, setSelectedDriver] = useState<string>('');
  const [isRushHour, setIsRushHour] = useState(false);
  const [isConnected, setIsConnected] = useState(false); // WebSocket connection status
  const [socket, setSocket] = useState<any>(null); // WebSocket instance
  const [rideData, setRideData] = useState<any>(null); // To store ride details when not using currentRide state directly
  const [waitTimeStart, setWaitTimeStart] = useState<Date | null>(null); // When wait time starts
  const [waitTimeElapsed, setWaitTimeElapsed] = useState<number>(0); // Wait time in seconds
  const [waitTimeCharges, setWaitTimeCharges] = useState<number>(0); // Total wait time charges
  const [pricingSettings, setPricingSettings] = useState<any>(null); // Current pricing settings for wait time rates

  const [rideOptions, setRideOptions] = useState<RideOption[]>([
    { id: 'economy', name: 'Economy', description: 'Compact cars • Budget-friendly', icon: '🚗', price: 12.50, eta: 8, multiplier: 1.0 },
    { id: 'standard', name: 'Standard', description: 'Mid-size sedans • Comfortable', icon: '🚙', price: 18.75, eta: 5, multiplier: 1.2 },
    { id: 'xl', name: 'XL', description: 'SUVs & minivans • Up to 6 passengers', icon: '🚐', price: 24.60, eta: 10, multiplier: 1.5 },
    { id: 'premium', name: 'Premium', description: 'Luxury vehicles • Premium experience', icon: '🏎️', price: 28.90, eta: 7, multiplier: 1.8 }
  ]);

  // Mock driver data for initial setup
  const [drivers, setDrivers] = useState<Driver[]>([
    { id: 'driver_1', name: 'Alex R.', vehicle: { model: 'Toyota Camry', color: 'Blue', plate: 'XYZ 123' }, rating: 4.8, phone: '555-1234' },
    { id: 'driver_2', name: 'Sarah M.', vehicle: { model: 'Honda Civic', color: 'Red', plate: 'ABC 456' }, rating: 4.7, phone: '555-5678' },
    { id: 'driver_3', name: 'Mike T.', vehicle: { model: 'Nissan Altima', color: 'White', plate: 'DEF 789' }, rating: 4.9, phone: '555-9012' },
  ]);

  // WebSocket connection setup
  useEffect(() => {
    // In a real app, you'd connect to a WebSocket server here
    // const ws = new WebSocket('ws://localhost:5000');
    // ws.onopen = () => {
    //   console.log('WebSocket connected');
    //   setIsConnected(true);
    //   ws.send(JSON.stringify({ type: 'register', userId: getUserIdFromToken(authToken) }));
    // };
    // ws.onmessage = (event) => {
    //   const message = JSON.parse(event.data);
    //   handleWebSocketMessage(message);
    // };
    // ws.onclose = () => {
    //   console.log('WebSocket disconnected');
    //   setIsConnected(false);
    // };
    // ws.onerror = (error) => {
    //   console.error('WebSocket error:', error);
    // };
    // setSocket(ws);

    // Mock connection for now
    setIsConnected(true);
    setSocket({}); // Use an empty object as a mock socket

    // Cleanup on unmount
    // return () => {
    //   if (ws) ws.close();
    // };
  }, []);

  const handleWebSocketMessage = (message: any) => {
    console.log('Received WebSocket message:', message);
    switch (message.type) {
      case 'driver_found':
        setCurrentRide(message.ride);
        setFareEstimate(message.ride.estimatedFare);
        showNotification(`🚗 Driver found! ${message.driver.name} is on the way`, 'success');
        setCurrentStep('matched'); // Transition to matched state
        // Start driver tracking simulation
        if (map) {
          startDriverTrackingSimulation(message.driver, message.ride.pickup.coordinates, message.ride.destination.coordinates);
        }
        break;
      case 'driver_location_update':
        setDriverLocation(message.location);
        if (driverMarker) {
          const icon = {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
                <g transform="rotate(${message.location.heading} 16 16)">
                  <circle cx="16" cy="16" r="14" fill="#10b981" stroke="white" stroke-width="2"/>
                  <polygon points="16,8 20,20 16,16 12,20" fill="white"/>
                </g>
              </svg>
            `),
            scaledSize: new window.google.maps.Size(32, 32),
            anchor: new window.google.maps.Point(16, 16)
          };
          driverMarker.setPosition({ lat: message.location.lat, lng: message.location.lng });
          driverMarker.setIcon(icon);
        }

        // Update real-time ETA
        if (currentLocation && message.location) {
          const distance = window.google.maps.geometry.spherical.computeDistanceBetween(
            new window.google.maps.LatLng(message.location.lat, message.location.lng),
            new window.google.maps.LatLng(currentLocation.lat, currentLocation.lng)
          );
          const distanceInMiles = distance / 1609.34;
          const etaMinutes = Math.max(1, Math.round(distanceInMiles / (message.location.speed / 60)));
          setRealTimeETA(etaMinutes);
        }
        break;
      case 'driver_arrived':
        showNotification('🎉 Your driver has arrived!', 'success');
        setCurrentStep('pickup');
        setRealTimeETA(0);
        
        // Start wait time tracking when driver arrives
        const arrivalTime = new Date();
        setWaitTimeStart(arrivalTime);
        console.log('⏱️ Wait time tracking started at:', arrivalTime.toLocaleTimeString());
        
        // Load pricing settings for wait time calculation
        fetch('/api/settings/pricing')
          .then(res => res.json())
          .then(data => {
            if (data.success) {
              setPricingSettings(data.settings);
              console.log('💰 Loaded pricing settings for wait time:', data.settings);
            }
          })
          .catch(error => console.error('Failed to load pricing settings:', error));
        
        // Show wait time notification
        showNotification('⏱️ Wait time tracking started. First 2 minutes are free.', 'info');
        break;
      case 'ride_completed':
        showNotification('✨ Trip completed. Thank you!', 'success');
        setCurrentStep('completed');
        setRideHistory(prev => {
          const updatedHistory = prev.map(item => item.id === message.rideId ? { ...item, status: 'completed' } : item);
          // Add the completed ride details if not already there (e.g., from booking confirmation)
          if (!updatedHistory.some(item => item.id === message.rideId)) {
            updatedHistory.unshift({
              id: message.rideId,
              destination: currentRide?.destination?.address || 'Unknown',
              pickup: currentRide?.pickup?.address || 'Unknown',
              date: new Date(message.completedAt).toLocaleDateString(),
              time: new Date(message.completedAt).toLocaleTimeString(),
              fare: message.finalFare,
              driver: message.driverName,
              rating: message.driverRating,
              status: 'completed'
            });
          }
          return updatedHistory;
        });
        break;
      case 'message':
        if (message.rideId === currentRide?.id) {
          setRideMessages(prev => [...prev, message]);
          if (!showMessaging) {
            showNotification(`💬 New message from ${message.senderName}`, 'info');
          }
        }
        break;
      default:
        break;
    }
  };

  // Initialize Google Maps API and map
  useEffect(() => {
    initializeGoogleMaps();
    loadPaymentMethods();
    loadRideHistory();
    loadFavoriteDestinations();
    loadVehicleTypes();
    requestNotificationPermission();
    // fetch('/api/drivers').then(res => res.json()).then(data => setDrivers(data)); // In a real app
  }, []);

  const initializeGoogleMaps = () => {
    if (window.google && window.google.maps) {
      initializeMap();
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyCYJnVS_4EdeLrxACl4W5eTOCQiwgYTk28&libraries=places,geometry&callback=initMap`;
    script.async = true;
    script.defer = true;

    window.initMap = () => {
      console.log('Google Maps API loaded');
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
        center: { lat: 36.3729, lng: -94.2088 }, // Bentonville, AR
        zoom: 13, // Slightly zoomed out to show more drivers
        mapTypeId: 'roadmap',
        disableDefaultUI: true, // Hide default controls
        zoomControl: true,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        gestureHandling: 'cooperative',
      });

      setMap(mapInstance);
      setIsMapLoaded(true);
      console.log('Map initialized');

      const autoCompleteService = new window.google.maps.places.AutocompleteService();
      setAutocompleteService(autoCompleteService);

      // Get current location and add marker
      getCurrentLocation(mapInstance);

      // Add initial nearby drivers (mock data)
      addNearbyDrivers(mapInstance);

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
          }
        },
        (error) => {
          console.warn('Geolocation error:', error);
          const fallbackLocation = { lat: 36.3729, lng: -94.2088 }; // Fallback to Bentonville, AR
          setCurrentLocation(fallbackLocation);
          setPickup(fallbackLocation);
          if (mapInstance) {
            mapInstance.setCenter(fallbackLocation);
            addCurrentLocationMarker(mapInstance, fallbackLocation);
          }
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      const fallbackLocation = { lat: 36.3729, lng: -94.2088 };
      setCurrentLocation(fallbackLocation);
      setPickup(fallbackLocation);
      if (mapInstance) {
        mapInstance.setCenter(fallbackLocation);
        addCurrentLocationMarker(mapInstance, fallbackLocation);
      }
    }
  };

  const addCurrentLocationMarker = (mapInstance: any, location: Location) => {
    if (!window.google || !window.google.maps) return;

    // Use AdvancedMarkerElement if available, fallback to legacy Marker
        let marker;
        if (window.google.maps.marker && window.google.maps.marker.AdvancedMarkerElement) {
          marker = new window.google.maps.marker.AdvancedMarkerElement({
            map: mapInstance,
            position: location,
            title: 'Your Location'
          });
        } else {
          marker = new window.google.maps.Marker({
            position: location,
            map: mapInstance,
            draggable: true,
            icon: {
              url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                <svg width="16" height="20" viewBox="0 0 16 20" xmlns="http://www.w3.org/2000/svg">
                  <path d="M8 0C3.582 0 0 3.582 0 8c0 8 8 12 8 12s8-4 8-12C16 3.582 12.418 0 8 0z" fill="#ef4444"/>
                  <circle cx="8" cy="8" r="3" fill="white"/>
                </svg>
              `),
              scaledSize: new window.google.maps.Size(16, 20),
              anchor: new window.google.maps.Point(8, 20)
            }
          });
        }

    marker.addListener('dragend', () => {
      const newPosition = marker.getPosition();
      if (newPosition) {
        const newLocation = { lat: newPosition.lat(), lng: newPosition.lng() };
        setCurrentLocation(newLocation);
        setPickup(newLocation);
        updatePickupAddress(newLocation);
      }
    });

    marker.addListener('click', () => {
      showNotification('📍 Drag the pin to adjust your pickup location', 'info');
    });

    setPickupMarker(marker);
  };

  const updatePickupAddress = (location: Location) => {
    if (!window.google || !window.google.maps) return;
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ location }, (results, status) => {
      if (status === 'OK' && results[0]) {
        console.log('New pickup address:', results[0].formatted_address);
        // In a real app, you'd update the UI with this address
      }
    });
  };

  // Add nearby driver markers (mock data)
  const addNearbyDrivers = (mapInstance: any) => {
    if (!window.google || !window.google.maps) return;

    const driverData = [
      { id: 'd1', name: 'Alex R.', lat: 36.375, lng: -94.205, heading: 45, speed: 25, vehicle: 'Toyota Camry', color: 'Blue', eta: '3 min', phone: '555-1234' },
      { id: 'd2', name: 'Sarah M.', lat: 36.370, lng: -94.215, heading: 180, speed: 30, vehicle: 'Honda Civic', color: 'Red', eta: '5 min', phone: '555-5678' },
      { id: 'd3', name: 'Mike T.', lat: 36.380, lng: -94.200, heading: 270, speed: 20, vehicle: 'Nissan Altima', color: 'White', eta: '6 min', phone: '555-9012' },
    ];

    const markers = [];
    driverData.forEach((driver) => {
      const icon = {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
          <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
            <g transform="rotate(${driver.heading} 16 16)">
              <circle cx="16" cy="16" r="14" fill="#10b981" stroke="white" stroke-width="2"/>
              <polygon points="16,8 20,20 16,16 12,20" fill="white"/>
            </g>
          </svg>
        `),
        scaledSize: new window.google.maps.Size(32, 32),
        anchor: new window.google.maps.Point(16, 16)
      };

      const marker = new window.google.maps.Marker({
        position: { lat: driver.lat, lng: driver.lng },
        map: mapInstance,
        icon: icon
      });

      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="padding: 10px; font-family: Arial, sans-serif;">
            <div style="font-weight: bold;">${driver.name}</div>
            <div>${driver.vehicle} (${driver.color})</div>
            <div>${driver.eta} away</div>
          </div>
        `
      });

      marker.addListener('click', () => {
        if (openInfoWindow) openInfoWindow.close();
        infoWindow.open(mapInstance, marker);
        setOpenInfoWindow(infoWindow);
      });

      markers.push({ marker, infoWindow, driver });
    });
    setDriverMarkers(markers);
  };

  const [openInfoWindow, setOpenInfoWindow] = useState<any>(null);
  const [driverMarkers, setDriverMarkers] = useState<any[]>([]);

  // Function to fetch location suggestions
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

    const placesService = new window.google.maps.places.PlacesService(map);
    placesService.getDetails({ placeId: suggestion.place_id, fields: ['geometry', 'name', 'formatted_address'] }, (place: any, status: any) => {
      if (status === window.google.maps.places.PlacesServiceStatus.OK && place.geometry) {
        const location = { lat: place.geometry.location.lat(), lng: place.geometry.location.lng() };
        setDestinationCoords(location); // Store coordinates
        if (map) {
          addDestinationMarker(map, location, place.name);
          calculateRoute(currentLocation, location);
        }

        // 🔄 Auto-refresh fare estimate with current admin pricing
        if (currentLocation) {
          console.log('🎯 Destination selected, refreshing fare estimate...');
          calculateFareWithSettings(currentLocation, location, selectedRide)
            .then(fare => {
              console.log('💰 Auto-updated fare estimate:', fare);
              setFareEstimate(fare);
              showNotification(`💵 Fare updated: ${formatPrice(fare.total)}`, 'success');
            })
            .catch(error => {
              console.error('Failed to update fare estimate:', error);
            });
        }
      }
    });
  };

  const addDestinationMarker = (mapInstance: any, location: Location, title: string) => {
    if (!window.google || !window.google.maps) return;

    // Updated destination marker styling
    const destinationMarker = new window.google.maps.Marker({
      position: location,
      map: mapInstance,
      title: title,
      icon: {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
          <svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
            <rect x="2" y="2" width="12" height="12" fill="#1f2937" stroke="white" stroke-width="2"/>
          </svg>
        `),
        scaledSize: new window.google.maps.Size(16, 16),
        anchor: new window.google.maps.Point(8, 8)
      }
    });
    // Optionally store destination marker to remove later
  };

  const calculateRoute = (origin: Location | null, destination: Location) => {
    if (!origin || !map || !window.google || !window.google.maps) return;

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

    directionsService.route({
      origin: origin,
      destination: destination,
      travelMode: window.google.maps.TravelMode.DRIVING,
    }, (result: any, status: any) => {
      if (status === 'OK') {
        directionsRenderer.setDirections(result);
        const bounds = new window.google.maps.LatLngBounds();
        bounds.extend(origin);
        bounds.extend(destination);
        map.fitBounds(bounds, { padding: 80 });
      } else {
        console.error('Directions request failed due to ' + status);
      }
    });
  };

  // Calculate fare estimate using backend API
  const calculateFareEstimate = async (pickup: Location, destination: Location, rideType: string) => {
    try {
      const response = await fetch('/api/rides/estimate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pickup,
          destination,
          rideType
        }),
      });

      const data = await response.json();

      if (data.success) {
        return {
          baseFare: data.fareEstimate.baseFare,
          distanceFare: data.fareEstimate.distanceFare,
          timeFare: data.fareEstimate.timeFare,
          surgeAmount: data.fareEstimate.surge?.amount || 0,
          total: data.fareEstimate.total,
          estimatedMinutes: data.fareEstimate.estimatedTravelTime,
          distanceMiles: data.fareEstimate.estimatedDistance,
          surge: data.fareEstimate.surge,
          breakdown: data.fareEstimate.breakdown,
          pricingSettings: data.pricingSettings
        };
      } else {
        throw new Error(data.error || 'Failed to calculate fare');
      }
    } catch (error) {
      console.error('Fare calculation error:', error);
      // Fallback to local calculation
      const distance = calculateDistance(pickup.lat, pickup.lng, destination.lat, destination.lng);
      const distanceMiles = distance * 0.621371;
      const estimatedMinutes = Math.max(5, Math.round(distanceMiles / 0.5 + 3));

      return {
        baseFare: 2.50,
        distanceFare: distanceMiles * 1.25,
        timeFare: estimatedMinutes * 0.35,
        surgeAmount: 0,
        total: 2.50 + (distanceMiles * 1.25) + (estimatedMinutes * 0.35),
        estimatedMinutes,
        distanceMiles,
        surge: { isActive: false, multiplier: 1.0 }
      };
    }
  };

  // Utility to calculate distance (Haversine formula)
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of the Earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // Distance in km
    return distance;
  };

  const deg2rad = (deg: number) => {
    return deg * (Math.PI / 180);
  };


  const startDriverTrackingSimulation = (driver: Driver, pickupLoc: Location, destinationLoc: Location) => {
    if (!map) return;

    // Remove existing driver marker if any
    if (driverMarker) {
      driverMarker.setMap(null);
    }

    // Create a new driver marker
    const initialDriverLocation = {
      lat: pickupLoc.lat + (Math.random() - 0.5) * 0.01, // Slight offset
      lng: pickupLoc.lng + (Math.random() - 0.5) * 0.01,
      heading: Math.random() * 360,
      speed: Math.random() * 15 + 20 // 20-35 mph
    };

    const icon = {
      url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
        <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
          <g transform="rotate(${initialDriverLocation.heading} 16 16)">
            <circle cx="16" cy="16" r="14" fill="#10b981" stroke="white" stroke-width="2"/>
            <polygon points="16,8 20,20 16,16 12,20" fill="white"/>
          </g>
        </svg>
      `),
      scaledSize: new window.google.maps.Size(32, 32),
      anchor: new window.google.maps.Point(16, 16)
    };

    const marker = new window.google.maps.Marker({
      position: { lat: initialDriverLocation.lat, lng: initialDriverLocation.lng },
      map: map,
      icon: icon
    });
    setDriverMarker(marker);

    // Simulate driver movement
    let currentSimulatedLocation = { ...initialDriverLocation };
    let routeSteps: any[] = [];
    let routeStepIndex = 0;
    let simulationInterval: NodeJS.Timeout | null = null;

    // Fetch route for more realistic movement
    const directionsService = new window.google.maps.DirectionsService();
    directionsService.route({
      origin: initialDriverLocation,
      destination: pickupLoc,
      travelMode: window.google.maps.TravelMode.DRIVING,
    }, (result: any, status: any) => {
      if (status === 'OK' && result.routes[0]) {
        routeSteps = result.routes[0].legs[0].steps;
        console.log(`Fetched ${routeSteps.length} route steps.`);
      } else {
        console.error('Directions for simulation failed:', status);
      }
    });

    simulationInterval = setInterval(() => {
      let nextLocation = { ...currentSimulatedLocation };
      let stepProgress = 0;

      if (routeSteps.length > 0 && routeStepIndex < routeSteps.length) {
        const currentStep = routeSteps[routeStepIndex];
        const stepStart = currentStep.start_location;
        const stepEnd = currentStep.end_location;

        // Simulate movement along the step
        const progressFactor = 0.2; // How much of the step is covered per interval
        stepProgress = (currentSimulatedLocation.progress || 0) + progressFactor;

        const lat = stepStart.lat() + (stepEnd.lat() - stepStart.lat()) * stepProgress;
        const lng = stepStart.lng() + (stepEnd.lng() - stepStart.lng()) * stepProgress;
        const latDiff = stepEnd.lat() - stepStart.lat();
        const lngDiff = stepEnd.lng() - stepStart.lng();
        const heading = (Math.atan2(lngDiff, latDiff) * 180 / Math.PI + 360) % 360;

        nextLocation = {
          lat: lat,
          lng: lng,
          heading: heading,
          speed: Math.random() * 10 + 20, // Realistic speed
          progress: stepProgress
        };

        if (stepProgress >= 1) {
          routeStepIndex++;
          nextLocation.progress = 0; // Reset progress for the next step
        }
      } else {
        // Fallback: direct movement towards pickup if no route or route finished
        const distanceToPickup = window.google.maps.geometry.spherical.computeDistanceBetween(
          new window.google.maps.LatLng(currentSimulatedLocation.lat, currentSimulatedLocation.lng),
          new window.google.maps.LatLng(pickupLoc.lat, pickupLoc.lng) // ETA to pickup
        );

        if (distanceToPickup < 50) { // Within 50 meters, driver has arrived
          if (simulationInterval) clearInterval(simulationInterval);
          showNotification('🎉 Your driver has arrived!', 'success');
          setCurrentStep('pickup');
          setRealTimeETA(0);
          
          // Start wait time tracking when driver arrives
          const arrivalTime = new Date();
          setWaitTimeStart(arrivalTime);
          console.log('⏱️ Wait time tracking started at:', arrivalTime.toLocaleTimeString());
          
          // Load pricing settings for wait time calculation
          fetch('/api/settings/pricing')
            .then(res => res.json())
            .then(data => {
              if (data.success) {
                setPricingSettings(data.settings);
                console.log('💰 Loaded pricing settings for wait time:', data.settings);
              }
            })
            .catch(error => console.error('Failed to load pricing settings:', error));
          
          // Show wait time notification
          showNotification('⏱️ Wait time tracking started. First 2 minutes are free.', 'info');
          
          // Send arrival notification via WebSocket
          // socket.emit('driver_arrived', { rideId: currentRide.id, driverId: driver.id });
          return;
        }

        // Move towards pickup
        const stepSize = 0.0001; // Smaller step for smoother movement
        const latDir = (pickupLoc.lat - currentSimulatedLocation.lat) > 0 ? 1 : -1;
        const lngDir = (pickupLoc.lng - currentSimulatedLocation.lng) > 0 ? 1 : -1;
        const latChange = latDir * stepSize * (1 + Math.random() * 0.2);
        const lngChange = lngDir * stepSize * (1 + Math.random() * 0.2);
        const heading = (Math.atan2(lngChange, latChange) * 180 / Math.PI + 360) % 360;

        nextLocation = {
          lat: currentSimulatedLocation.lat + latChange,
          lng: currentSimulatedLocation.lng + lngChange,
          heading: heading,
          speed: Math.random() * 10 + 20,
          progress: 0 // Not relevant in fallback
        };
      }

      currentSimulatedLocation = nextLocation;
      setDriverLocation(currentSimulatedLocation); // Update state for ETA calculation

      // Update marker position and icon
      marker.setPosition({ lat: currentSimulatedLocation.lat, lng: currentSimulatedLocation.lng });
      const updatedIcon = {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
          <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
            <g transform="rotate(${currentSimulatedLocation.heading} 16 16)">
              <circle cx="16" cy="16" r="14" fill="#10b981" stroke="white" stroke-width="2"/>
              <polygon points="16,8 20,20 16,16 12,20" fill="white"/>
            </g>
          </svg>
        `),
        scaledSize: new window.google.maps.Size(32, 32),
        anchor: new window.google.maps.Point(16, 16)
      };
      marker.setIcon(updatedIcon);

      // Calculate and display real-time ETA
      const distanceToDest = window.google.maps.geometry.spherical.computeDistanceBetween(
        new window.google.maps.LatLng(currentSimulatedLocation.lat, currentSimulatedLocation.lng),
        new window.google.maps.LatLng(pickupLoc.lat, pickupLoc.lng) // ETA to pickup
      );
      const distanceInMiles = distanceToDest / 1609.34;
      const etaMinutes = Math.max(1, Math.round(distanceInMiles / (currentSimulatedLocation.speed / 60)));
      setRealTimeETA(etaMinutes);

      // Simulate sending location updates (optional, for demonstration)
      // if (simulationInterval % 5 === 0) { // Send update every 5 intervals
      //   socket.emit('driver_location_update', {
      //     rideId: currentRide.id,
      //     driverId: driver.id,
      //     location: currentSimulatedLocation
      //   });
      // }

    }, 3000); // Update every 3 seconds

    return () => {
      if (simulationInterval) clearInterval(simulationInterval);
      if (marker) marker.setMap(null);
    };
  };

  // Handle booking logic
  const bookRide = async () => {
    if (!currentLocation) {
      showNotification('❌ Waiting for current location...', 'warning');
      return;
    }
    if (!destination.trim() || !destinationCoords) {
      showNotification('❌ Please enter a valid destination', 'error');
      return;
    }
    if (!selectedPaymentMethod) {
      showNotification('❌ Please select a payment method', 'error');
      return;
    }

    showNotification('🔍 Searching for drivers...', 'info');

    try {
      const response = await fetch('/api/rides/request', { // Use relative path for API requests
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          pickup: {
            address: 'Current Location', // You might want to get a real address
            coordinates: currentLocation
          },
          destination: {
            address: destination,
            coordinates: destinationCoords
          },
          rideType: selectedRide,
          scheduledTime: isScheduled ? new Date(`${scheduleDate} ${scheduleTime}`) : null,
          paymentMethodId: selectedPaymentMethod.id
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to book ride');
      }

      setCurrentRide(data.ride);
      setFareEstimate(data.ride.estimatedFare);
      setCurrentStep('matched');
      showNotification(`🚗 Driver found! ${data.driver.name} is on the way`, 'success');

      // Save to ride history upon booking confirmation
      const rideHistoryItem = {
        id: data.ride.id,
        destination: destination,
        pickup: 'Current Location',
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        fare: data.ride.estimatedFare.total,
        driver: data.driver.name,
        rating: data.driver.rating,
        status: 'completed' as 'completed' | 'cancelled'
      };
      setRideHistory(prev => [rideHistoryItem, ...prev]);

      // Start driver tracking simulation
      if (map) {
        startDriverTrackingSimulation(data.driver, currentLocation!, destinationCoords!);
      }

    } catch (error: any) {
      console.error('Booking error:', error);
      showNotification(`❌ ${error.message}`, 'error');
      setCurrentStep('booking'); // Go back to booking state
    }
  };

  // Handle ride cancellation
  const cancelRide = () => {
    if (!currentRide) return;
    if (!window.confirm('Are you sure you want to cancel this ride?')) return;

    // In a real app, send a cancellation request to the backend via API or WebSocket
    // socket.emit('cancel_ride', { rideId: currentRide.id });

    showNotification('😞 Ride cancelled.', 'info');
    setCurrentRide(null);
    setFareEstimate(null);
    setDestination('');
    setDestinationCoords(null);
    setPickup(currentLocation); // Reset pickup to current location
    setCurrentStep('booking');
    if (driverMarker) driverMarker.setMap(null);
    if (driverTrackingLine) driverTrackingLine.setMap(null);
    setDriverMarker(null);
    setDriverTrackingLine(null);
    setRealTimeETA(null);
  };

  // Handle ride completion
  const completeRide = () => {
    showNotification('✨ Trip completed! Thank you for riding.', 'success');
    setCurrentStep('completed');

    // Update ride history with final details (e.g., final fare, driver rating)
    setRideHistory(prev => {
      const updatedHistory = prev.map(item => {
        if (item.id === currentRide?.id) {
          return {
            ...item,
            fare: currentRide.fare?.total || item.fare, // Use actual fare if available
            driver: currentRide?.driver?.name || item.driver,
            rating: currentRide?.driver?.rating || item.driver.rating,
            status: 'completed'
          };
        }
        return item;
      });
      return updatedHistory;
    });

    // Reset for next ride after a short delay
    setTimeout(() => {
      setCurrentRide(null);
      setFareEstimate(null);
      setDestination('');
      setDestinationCoords(null);
      setPickup(currentLocation);
      setCurrentStep('booking');
      if (driverMarker) driverMarker.setMap(null);
      if (driverTrackingLine) driverTrackingLine.setMap(null);
      setDriverMarker(null);
      setDriverTrackingLine(null);
      setRealTimeETA(null);
      setShowTipSelection(true); // Show tip selection after ride completion
    }, 3000);
  };

  // Handle voice input for destination
  const startVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window)) {
      showNotification('❌ Voice input not supported in this browser', 'error');
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    setIsVoiceActive(true);

    recognition.onstart = () => {
      showNotification('🎤 Listening... Say your destination', 'info');
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setDestination(transcript);
      showNotification(`🎯 Destination set: ${transcript}`, 'success');
      fetchSuggestions(transcript); // Fetch suggestions for the spoken destination
    };

    recognition.onerror = (event: any) => {
      console.error('Voice recognition error:', event.error);
      showNotification('❌ Voice input failed. Please try again.', 'error');
    };

    recognition.onend = () => {
      setIsVoiceActive(false);
    };

    recognition.start();
  };

  // Handle sending messages in chat
  const sendMessage = () => {
    if (!newMessage.trim() || !currentRide || !socket) return;

    const messagePayload = {
      rideId: currentRide.id,
      senderId: getUserIdFromToken(authToken),
      senderName: 'You', // This should ideally be the user's actual name
      recipientId: currentRide.driver?.id,
      text: newMessage,
      timestamp: new Date().toISOString()
    };

    // socket.emit('message', messagePayload); // Send message via WebSocket
    setRideMessages(prev => [...prev, messagePayload]); // Add to local state
    setNewMessage('');
  };

  // Function to request notification permission
  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          console.log('Notification permission granted.');
        }
      } catch (error) {
        console.error('Error requesting notification permission:', error);
      }
    }
  };

  // Load initial data
  const loadPaymentMethods = () => {
    const methods: PaymentMethod[] = [
      { id: 'visa_4567', type: 'credit', name: 'Visa', details: '****4567', icon: '💳', isDefault: true },
      { id: 'apple_pay', type: 'apple_pay', name: 'Apple Pay', details: 'iPhone', icon: '🍎' },
      { id: 'google_pay', type: 'google_pay', name: 'Google Pay', details: 'Linked', icon: '🔵' },
      { id: 'paypal', type: 'paypal', name: 'PayPal', details: 'john@email.com', icon: '🌐' }
    ];
    setPaymentMethods(methods);
    setSelectedPaymentMethod(methods.find(m => m.isDefault));
  };

  // Auto-refresh pricing every 30 seconds when destination is set
  useEffect(() => {
    if (!currentLocation || !destinationCoords || currentStep !== 'booking') return;

    const refreshInterval = setInterval(() => {
      console.log('🔄 Auto-refreshing pricing...');
      calculateFareWithSettings(currentLocation, destinationCoords, selectedRide)
        .then(fare => {
          const oldTotal = fareEstimate?.total || 0;
          const newTotal = fare.total;

          setFareEstimate(fare);

          // Only show notification if price changed significantly (more than $0.50)
          if (Math.abs(newTotal - oldTotal) > 0.50) {
            const change = newTotal > oldTotal ? 'increased' : 'decreased';
            showNotification(`💰 Price ${change} to ${formatPrice(newTotal)}`, 'info');
          }
        })
        .catch(error => {
          console.error('Auto-refresh pricing failed:', error);
        });
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(refreshInterval);
  }, [currentLocation, destinationCoords, selectedRide, currentStep, fareEstimate?.total]);

  // Wait time tracking effect
  useEffect(() => {
    let waitInterval: NodeJS.Timeout;
    
    if (waitTimeStart && pricingSettings) {
      waitInterval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - waitTimeStart.getTime()) / 1000);
        setWaitTimeElapsed(elapsed);
        
        // Calculate wait time charges (charge per minute after initial grace period)
        const gracePeriodSeconds = 120; // 2 minutes grace period
        const chargeableSeconds = Math.max(0, elapsed - gracePeriodSeconds);
        const chargeableMinutes = chargeableSeconds / 60;
        const waitRate = parseFloat(pricingSettings.perMinuteFare) || 0.35;
        const charges = chargeableMinutes * waitRate;
        
        setWaitTimeCharges(charges);
      }, 1000);
    }

    return () => {
      if (waitInterval) clearInterval(waitInterval);
    };
  }, [waitTimeStart, pricingSettings]);

  const loadRideHistory = () => {
    // In a real app, fetch from local storage or API
    const mockHistory: RideHistoryItem[] = [
      { id: 'ride_001', destination: 'Starbucks, 123 Main St', pickup: 'Home, 456 Oak Ave', date: '2024-01-15', time: '14:30', fare: 12.50, driver: 'Michael Chen', rating: 4.9, status: 'completed' },
      { id: 'ride_002', destination: 'Downtown Office, 789 Business Ave', pickup: 'Home, 456 Oak Ave', date: '2024-01-14', time: '08:15', fare: 18.75, driver: 'Sarah Williams', rating: 4.8, status: 'completed' },
    ];
    setRideHistory(mockHistory);
  };

  const loadFavoriteDestinations = () => {
    const favs: FavoriteDestination[] = [
      { id: 'home', name: 'Home', address: '456 Oak Avenue', type: 'home', icon: '🏠' },
      { id: 'work', name: 'Work', address: '789 Business Ave', type: 'work', icon: '💼' },
    ];
    setFavoriteDestinations(favs);
  };

  const loadVehicleTypes = async () => {
    try {
      console.log('🚗 Loading vehicle types from backend...');
      
      // First get pricing settings to calculate estimated prices
      const pricingResponse = await fetch('/api/settings/pricing');
      const pricingData = await pricingResponse.json();
      
      if (pricingData.success && pricingData.settings) {
        const settings = pricingData.settings;
        console.log('💰 Loaded pricing settings for vehicle types:', settings);
        
        // Create updated ride options with current pricing
        const updatedRideOptions: RideOption[] = [
          {
            id: 'economy',
            name: 'Economy',
            description: 'Compact cars • Budget-friendly',
            icon: '🚗',
            price: parseFloat(settings.baseFareEconomy) || 2.10,
            eta: 8,
            multiplier: 1.0
          },
          {
            id: 'standard',
            name: 'Standard',
            description: 'Mid-size sedans • Comfortable',
            icon: '🚙',
            price: parseFloat(settings.baseFareStandard) || 2.50,
            eta: 5,
            multiplier: 1.2
          },
          {
            id: 'xl',
            name: 'XL',
            description: 'SUVs & minivans • Up to 6 passengers',
            icon: '🚐',
            price: parseFloat(settings.baseFareXL) || 3.50,
            eta: 10,
            multiplier: 1.5
          },
          {
            id: 'premium',
            name: 'Premium',
            description: 'Luxury vehicles • Premium experience',
            icon: '🏎️',
            price: parseFloat(settings.baseFarePremium) || 4.50,
            eta: 7,
            multiplier: 1.8
          }
        ];
        
        setRideOptions(updatedRideOptions);
        console.log('🚗 Updated ride options with live pricing:', updatedRideOptions);
      } else {
        console.warn('⚠️ Failed to load pricing settings, using default ride options');
      }
    } catch (error) {
      console.error('❌ Error loading vehicle types:', error);
      showNotification('⚠️ Using default vehicle options', 'warning');
    }
  };

  // Utility to format prices
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
  };

  // Show notifications
  const showNotification = (message: string, type: 'info' | 'warning' | 'success' | 'error') => {
    const notificationDiv = document.createElement('div');
    notificationDiv.textContent = message;
    notificationDiv.style.cssText = `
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
      animation: slideDown 0.3s ease-out forwards;
      max-width: 300px;
      text-align: center;
    `;
    document.body.appendChild(notificationDiv);

    const styleSheet = document.createElement("style");
    styleSheet.type = "text/css";
    styleSheet.innerText = `
      @keyframes slideDown {
        from { opacity: 0; transform: translateX(-50%) translateY(-20px); }
        to { opacity: 1; transform: translateX(-50%) translateY(0); }
      }
      @keyframes slideUp {
        from { opacity: 1; transform: translateX(-50%) translateY(0); }
        to { opacity: 0; transform: translateX(-50%) translateY(-20px); }
      }
    `;
    document.head.appendChild(styleSheet);

    setTimeout(() => {
      notificationDiv.style.animation = 'slideUp 0.3s ease-in forwards';
      setTimeout(() => {
        notificationDiv.remove();
        styleSheet.remove();
      }, 300);
    }, 4000);

    // Browser notification
    if (Notification.permission === 'granted') {
      new Notification('RideFlow Update', { body: message, icon: '/favicon.svg' });
    }
  };

  // Enhanced fare calculation using the formula: Base Rate + (Distance × Per Mile Rate) + (Wait Minutes × Per Minute Rate)
  const calculateFareWithSettings = async (pickup: Location, destination: Location, rideType: string) => {
    try {
      console.log('🔄 Fetching live pricing settings from backend...');

      // Always fetch fresh pricing settings
      const response = await fetch('/api/settings/pricing', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-cache' // Force fresh fetch every time
      });

      if (!response.ok) {
        throw new Error(`Pricing API returned ${response.status}`);
      }

      const data = await response.json();
      console.log('💰 Received pricing settings:', data);

      let baseFare = 2.50;
      let perMile = 1.25;
      let perMinute = 0.35;
      let surgePricingEnabled = true;
      let maxSurgeMultiplier = 3.0;

      if (data.success && data.settings) {
        // Use vehicle-specific base fares from settings
        const baseFaresByType = {
          economy: parseFloat(data.settings.baseFareEconomy) || 2.10,
          standard: parseFloat(data.settings.baseFareStandard) || 2.50,
          xl: parseFloat(data.settings.baseFareXL) || 3.50,
          premium: parseFloat(data.settings.baseFarePremium) || 4.50
        };

        baseFare = baseFaresByType[rideType as keyof typeof baseFaresByType] || baseFaresByType.standard;
        perMile = parseFloat(data.settings.perMileFare) || 1.25;
        perMinute = parseFloat(data.settings.perMinuteFare) || 0.35;
        surgePricingEnabled = data.settings.surgePricing;
        maxSurgeMultiplier = parseFloat(data.settings.maxSurgeMultiplier);

        console.log(`📊 Applied ${rideType} pricing: Base=$${baseFare.toFixed(2)}, PerMile=$${perMile.toFixed(2)}, PerMin=$${perMinute.toFixed(2)}`);
      }

      // Calculate distance to destination
      const distance = calculateDistance(pickup.lat, pickup.lng, destination.lat, destination.lng);
      const distanceMiles = distance * 0.621371;
      
      // Estimate travel time in minutes (more realistic city driving speeds)
      const estimatedMinutes = Math.ceil(distanceMiles / 0.4); // ~24 mph average city speed
      
      // Apply the requested formula: Base Rate + (Distance × Per Mile Rate) + (Wait Minutes × Per Minute Rate)
      const distanceFare = distanceMiles * perMile;
      const timeFare = estimatedMinutes * perMinute;
      const subtotal = baseFare + distanceFare + timeFare;

      console.log(`📐 Fare calculation breakdown:
        Base Rate (${rideType}): $${baseFare.toFixed(2)}
        Distance (${distanceMiles.toFixed(2)} mi × $${perMile.toFixed(2)}): $${distanceFare.toFixed(2)}
        Time (${estimatedMinutes} min × $${perMinute.toFixed(2)}): $${timeFare.toFixed(2)}
        Subtotal: $${subtotal.toFixed(2)}`);

      // Enhanced surge calculation using admin settings
      let surgeMultiplier = 1.0;
      let surgeFactors: string[] = [];

      if (surgePricingEnabled) {
        const hour = new Date().getHours();
        const dayOfWeek = new Date().getDay();

        // Peak hours surge
        if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)) {
          surgeMultiplier += 0.3;
          surgeFactors.push('Peak Hours');
        }

        // Weekend surge
        if (dayOfWeek === 0 || dayOfWeek === 6) {
          surgeMultiplier += 0.2;
          surgeFactors.push('Weekend');
        }

        // Late night surge
        if (hour >= 22 || hour <= 5) {
          surgeMultiplier += 0.4;
          surgeFactors.push('Late Night');
        }

        // Cap surge at admin-defined maximum
        surgeMultiplier = Math.min(surgeMultiplier, maxSurgeMultiplier);
      }

      const surgeAmount = subtotal * (surgeMultiplier - 1);
      const total = subtotal * surgeMultiplier;

      console.log(`💵 Final fare: $${total.toFixed(2)} (${surgeMultiplier > 1 ? `${surgeMultiplier.toFixed(1)}x surge` : 'no surge'})`);

      return {
        baseFare,
        distanceFare,
        timeFare,
        surgeAmount,
        total,
        estimatedMinutes,
        distanceMiles,
        surge: {
          isActive: surgeMultiplier > 1,
          multiplier: surgeMultiplier,
          factors: surgeFactors,
          demandLevel: surgeMultiplier > 2 ? 'Very High' : surgeMultiplier > 1.5 ? 'High' : surgeMultiplier > 1.2 ? 'Moderate' : 'Low',
          availableDrivers: Math.floor(Math.random() * 15) + 5,
          pendingRequests: Math.floor(Math.random() * 8) + 1
        },
        breakdown: { baseFare, distanceFare, timeFare, surgeAmount },
        pricingSettings: data.settings
      };
    } catch (error) {
      console.error('❌ Failed to fetch pricing settings:', error);
      showNotification('⚠️ Using default pricing - connection issue', 'warning');

      // Fallback to default pricing if API fails
      const baseFare = 2.50;
      const perMile = 1.25;
      const perMinute = 0.35;
      const distance = calculateDistance(pickup.lat, pickup.lng, destination.lat, destination.lng);
      const distanceMiles = distance * 0.621371;
      const estimatedMinutes = Math.ceil(distanceMiles / 0.4);
      const distanceFare = distanceMiles * perMile;
      const timeFare = estimatedMinutes * perMinute;
      const subtotal = baseFare + distanceFare + timeFare;
      const total = subtotal;

      return {
        baseFare,
        distanceFare,
        timeFare,
        surgeAmount: 0,
        total,
        estimatedMinutes,
        distanceMiles,
        surge: { isActive: false, multiplier: 1.0, factors: [], demandLevel: 'Low', availableDrivers: 10, pendingRequests: 1 },
        breakdown: { baseFare, distanceFare, timeFare, surgeAmount: 0 }
      };
    }
  };

  // Handle state updates for booking flow
  const handleBookRide = () => {
    if (currentStep === 'booking') {
      bookRide();
    } else if (currentStep === 'matched') {
      // Transition to pickup when driver is confirmed
      setCurrentStep('pickup');
      showNotification('🚗 Driver is on the way!', 'success');
    } else if (currentStep === 'pickup') {
      // Transition to riding when passenger gets in
      setCurrentStep('riding');
      showNotification('Enjoy your ride!', 'info');
    } else if (currentStep === 'riding') {
      // Transition to completed after ride
      completeRide();
    }
  };

  // Handle schedule toggle
  const handleScheduleToggle = () => {
    setIsScheduled(!isScheduled);
    if (!isScheduled) {
      setShowCalendarPicker(true);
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

  // Generate time slots for schedule picker
  const generateTimeSlots = () => {
    const slots: string[] = [];
    const now = new Date();
    const today = now.toDateString();
    const selectedDateStr = selectedCalendarDate?.toDateString();

    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        const timeSlot = new Date(selectedDateStr || today);
        timeSlot.setHours(hour, minute, 0, 0);

        // If it's today, only show future time slots (with a buffer)
        if (selectedDateStr === today && timeSlot.getTime() <= now.getTime() + 30 * 60000) {
          continue;
        }

        const timeString = timeSlot.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
        slots.push(timeString);
      }
    }
    return slots;
  };

  // Handle date selection in calendar
  const handleDateSelect = (date: Date) => {
    setSelectedCalendarDate(date);
    setScheduleDate(date.toISOString().split('T')[0]);
    setTimeSlots(generateTimeSlots());
    setSelectedTimeSlot(''); // Reset selected time slot
  };

  // Handle time slot selection
  const handleTimeSlotSelect = (timeSlot: string) => {
    setSelectedTimeSlot(timeSlot);
    // Convert 12-hour format to 24-hour format for the backend
    const [time, period] = timeSlot.split(' ');
    let [hours, minutes] = time.split(':');
    let hour24 = parseInt(hours);

    if (period === 'PM' && hour24 !== 12) hour24 += 12;
    if (period === 'AM' && hour24 === 12) hour24 = 0;

    setScheduleTime(`${hour24.toString().padStart(2, '0')}:${minutes}`);
  };

  // Render the calendar UI
  const renderCalendar = () => {
    const today = new Date();
    const currentMonth = selectedCalendarDate?.getMonth() || today.getMonth();
    const currentYear = selectedCalendarDate?.getFullYear() || today.getFullYear();

    const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
    const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);
    const firstDayWeekday = firstDayOfMonth.getDay();
    const daysInMonth = lastDayOfMonth.getDate();

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const days = [];

    for (let i = 0; i < firstDayWeekday; i++) days.push(<div key={`empty-${i}`} style={{ padding: '12px' }}></div>);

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
            padding: '12px', textAlign: 'center', cursor: isPast ? 'not-allowed' : 'pointer',
            borderRadius: '8px', fontSize: '14px', fontWeight: isSelected ? '700' : '500',
            backgroundColor: isSelected ? '#3b82f6' : isToday ? '#eff6ff' : 'transparent',
            color: isSelected ? 'white' : isPast ? '#d1d5db' : isToday ? '#3b82f6' : '#1f2937',
            border: isToday && !isSelected ? '2px solid #3b82f6' : '2px solid transparent',
            opacity: isPast ? 0.4 : 1, transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => { if (!isPast && !isSelected) e.currentTarget.style.backgroundColor = '#f3f4f6'; }}
          onMouseLeave={(e) => { if (!isPast && !isSelected) e.currentTarget.style.backgroundColor = 'transparent'; }}
        >
          {day}
        </div>
      );
    }

    const navigateMonth = (direction: number) => {
      const newDate = new Date(currentYear, currentMonth + direction, 1);
      // Prevent navigating to past months if it's the current year
      if (newDate >= today || (newDate.getMonth() === today.getMonth() && newDate.getFullYear() === today.getFullYear())) {
        setSelectedCalendarDate(newDate);
      }
    };

    return (
      <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', border: '2px solid #e5e7eb' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <button onClick={() => navigateMonth(-1)} disabled={currentYear === today.getFullYear() && currentMonth === today.getMonth()} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', padding: '8px', borderRadius: '8px', opacity: (currentYear === today.getFullYear() && currentMonth === today.getMonth()) ? 0.3 : 1 }}>←</button>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1f2937', margin: 0 }}>{monthNames[currentMonth]} {currentYear}</h3>
          <button onClick={() => navigateMonth(1)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', padding: '8px', borderRadius: '8px' }}>→</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', marginBottom: '10px' }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div key={day} style={{ padding: '8px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>{day}</div>)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>{days}</div>
      </div>
    );
  };

  // Handle destination input change
  const handleDestinationInput = (value: string) => {
    setDestination(value);
    if (value.length > 2) {
      fetchSuggestions(value);
    } else {
      setShowSuggestions(false);
      setSuggestions([]);
    }
  };

  // Main render logic
  return (
    <div style={{ maxWidth: '450px', margin: '0 auto', height: '100vh', backgroundColor: '#f8fafc', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif', position: 'relative', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)', color: 'white', padding: '8px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 1000, boxShadow: '0 2px 10px rgba(0,0,0,0.1)', flexShrink: 0 }}>
        <button onClick={() => setShowMenu(!showMenu)} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '6px', padding: '6px', color: 'white', cursor: 'pointer' }}><Menu size={18} /></button>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '36px', fontWeight: '700', margin: 0, lineHeight: '1' }}>π</h1>
          <p style={{ fontSize: '10px', opacity: 0.8, margin: 0, color: '#60a5fa' }}>Premium Rideshare</p>
        </div>
        <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><User size={16} /></div>
      </div>

      {/* Purple Scrollable Container */}
      <div style={{ 
        flex: 1,
        background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
        padding: '4px',
        borderRadius: '16px 16px 0 0',
        margin: '0 4px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ 
          height: '100%',
          backgroundColor: '#f8fafc',
          borderRadius: '12px 12px 0 0',
          overflow: 'auto',
          position: 'relative'
        }}>
          
          {/* Where to? Section - Compact */}
          <div style={{ backgroundColor: 'white', padding: '12px', margin: '8px 8px 4px 8px', borderRadius: '12px', border: '2px solid #e11d48', boxShadow: '0 2px 8px rgba(225, 29, 72, 0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#1f2937', margin: 0, flex: 1 }}>Where to?</h2>
              <button onClick={() => startVoiceInput()} disabled={isVoiceActive} style={{ background: isVoiceActive ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' : 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', border: 'none', borderRadius: '8px', padding: '6px 8px', color: 'white', cursor: isVoiceActive ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '600', boxShadow: isVoiceActive ? '0 2px 6px rgba(239, 68, 68, 0.3)' : '0 2px 6px rgba(59, 130, 246, 0.3)', opacity: isVoiceActive ? 0.8 : 1, transform: isVoiceActive ? 'scale(0.98)' : 'scale(1)', transition: 'all 0.2s' }}>🎤 {isVoiceActive ? 'Listening...' : 'Hey Pi'}</button>
            </div>
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', zIndex: 2 }} />
              <input
                type="text"
                value={destination}
                onChange={(e) => handleDestinationInput(e.target.value)}
                placeholder="Enter destination"
                style={{
                  width: '100%',
                  padding: '10px 10px 10px 36px',
                  border: `2px solid ${showSuggestions ? '#3b82f6' : '#e5e7eb'}`,
                  borderRadius: showSuggestions ? '8px 8px 0 0' : '8px',
                  fontSize: '13px',
                  backgroundColor: '#f9fafb',
                  transition: 'all 0.2s',
                  outline: 'none',
                  zIndex: 1
                }}
                onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; if (suggestions.length > 0) setShowSuggestions(true); }}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              />

              {showSuggestions && suggestions.length > 0 && (
                <div style={{ position: 'absolute', top: '100%', left: '0', right: '0', backgroundColor: 'white', border: '2px solid #3b82f6', borderTop: 'none', borderRadius: '0 0 8px 8px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 10, maxHeight: '120px', overflowY: 'auto' }}>
                  {suggestions.map((suggestion, index) => (
                    <div key={suggestion.place_id} onClick={() => selectSuggestion(suggestion)} style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: index < suggestions.length - 1 ? '1px solid #f3f4f6' : 'none', transition: 'background-color 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <MapPin size={14} color="#6b7280" />
                        <div>
                          <div style={{ fontWeight: '600', color: '#1f2937', fontSize: '11px' }}>{suggestion.main_text}</div>
                          {suggestion.secondary_text && <div style={{ fontSize: '9px', color: '#6b7280', marginTop: '1px' }}>{suggestion.secondary_text}</div>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Current Location Section - Compact */}
          <div style={{ backgroundColor: 'white', padding: '8px 12px', margin: '4px 8px', borderRadius: '8px', border: '2px solid #e11d48', boxShadow: '0 1px 4px rgba(225, 29, 72, 0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={14} color="#10b981" />
              <span style={{ fontSize: '12px', color: '#1f2937', fontWeight: '500' }}>Current Location</span>
            </div>
          </div>

          {/* Map Container - Embedded in scroll */}
          <div style={{ height: '240px', position: 'relative', backgroundColor: '#e5e7eb', margin: '4px 8px', borderRadius: '12px', border: '2px solid #e5e7eb', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
            <div ref={mapRef} style={{ width: '100%', height: '100%', borderRadius: '10px' }} />

            {!isMapLoaded && (
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', textAlign: 'center', padding: '16px', borderRadius: '10px' }}>
                <div>
                  <div style={{ fontSize: '32px', marginBottom: '12px' }}>🗺️</div>
                  <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px' }}>Loading Map...</div>
                  <div style={{ fontSize: '11px', opacity: 0.8 }}>Connecting to Google Maps</div>
                </div>
              </div>
            )}

            {currentLocation && isMapLoaded && (
              <button
                onClick={() => {
                  if (currentLocation && map) {
                    map.setCenter(currentLocation);
                    map.setZoom(18);
                    if (pickupMarker) {
                      pickupMarker.setAnimation(window.google.maps.Animation.BOUNCE);
                      setTimeout(() => pickupMarker.setAnimation(null), 1500);
                    }
                    showNotification('📍 Centered on your location', 'info');
                  }
                }}
                style={{
                  position: 'absolute',
                  top: '12px',
                  left: '12px',
                  background: 'rgba(255,255,255,0.95)',
                  backdropFilter: 'blur(10px)',
                  padding: '6px 10px',
                  borderRadius: '16px',
                  fontSize: '10px',
                  fontWeight: '600',
                  color: '#1e293b',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <MapPin size={12} color="#10b981" />Current Location
              </button>
            )}

            {/* Dynamic UI based on currentStep */}
            {currentStep === 'searching' && (
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', padding: '16px', borderRadius: '12px', textAlign: 'center', boxShadow: '0 4px 15px rgba(0,0,0,0.15)' }}>
                <div style={{ width: '32px', height: '32px', border: '2px solid #e2e8f0', borderTop: '2px solid #3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
                <div style={{ fontWeight: '600', color: '#1e293b', marginBottom: '2px', fontSize: '12px' }}>Finding your driver...</div>
                <div style={{ fontSize: '10px', color: '#6b7280' }}>Just a moment</div>
              </div>
            )}
          </div>

          {/* Bottom Panel - Compact */}
          <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '12px', margin: '4px 8px 8px 8px', border: '2px solid #e11d48', boxShadow: '0 2px 8px rgba(225, 29, 72, 0.1)', minHeight: '200px' }}>
        {/* Premium Vehicle Selection - Compact */}
            {currentStep === 'booking' && (
              <div style={{ marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '16px' }}>🏎️</span>
                    <div>
                      <div style={{ fontWeight: '600', color: '#1f2937', fontSize: '14px' }}>Premium</div>
                      <div style={{ fontSize: '10px', color: '#6b7280' }}>Luxury vehicles • Premium experience • 7 min</div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: '700', color: '#1f2937', fontSize: '16px' }}>$4.50</div>
                  </div>
                </div>
              </div>
            )}

            {/* Schedule Checkbox - Compact */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', padding: '6px 10px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <input type="checkbox" id="scheduleToggle" checked={isScheduled} onChange={handleScheduleToggle} style={{ width: '16px', height: '16px', accentColor: '#3b82f6' }} />
              <label htmlFor="scheduleToggle" style={{ fontSize: '12px', fontWeight: '600', color: '#1f2937', cursor: 'pointer' }}>Schedule this ride for later</label>
            </div>

            {/* Payment Method - Compact */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '16px' }}>💳</span>
                <div>
                  <div style={{ fontWeight: '600', color: '#1f2937', fontSize: '12px' }}>Visa ****4567</div>
                  <div style={{ fontSize: '10px', color: '#6b7280' }}>Default payment</div>
                </div>
              </div>
              <div style={{ transform: 'rotate(0deg)', fontSize: '12px', color: '#6b7280' }}>⌄</div>
            </div>

            {/* Book Ride Button - Compact */}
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
                borderRadius: '10px',
                padding: '12px',
                fontSize: '14px',
                fontWeight: '700',
                cursor: destination.trim() ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              {isConnected ? '🚀' : '📱'}
              {isScheduled ? 'Schedule Ride' : 'Confirm Ride'} •
              $4.50
            </button>
          </div>
        </div>
      </div>

        {/* Ride Status Bar */}
        {rideStatus !== 'idle' && (
          <div style={{ background: rideStatus === 'completed' ? '#10b981' : '#3b82f6', color: 'white', padding: '16px', borderRadius: '12px', marginBottom: '20px', textAlign: 'center' }}>
            <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>
              {rideStatus === 'searching' && '🔍 Searching for drivers...'}
              {rideStatus === 'confirmed' && '✅ Ride Confirmed!'}
              {rideStatus === 'in-progress' && '🚗 Your ride is on the way'}
              {rideStatus === 'completed' && '✨ Trip completed! Thank you!'}
            </div>
            {currentRide && (
              <div style={{ fontSize: '14px', opacity: 0.9 }}>
                {rideStatus === 'confirmed' && `${currentRide.driver.name} will arrive in ${currentRide.fare.estimatedTime} minutes`}
                {rideStatus === 'in-progress' && `Driver: ${currentRide.driver.name} • ${currentRide.driver.vehicle.color} ${currentRide.driver.vehicle.model}`}
                {rideStatus === 'completed' && `Total: $${currentRide.fare.total.toFixed(2)} • Paid with ${paymentMethods.find(p => p.id === selectedPaymentMethod?.id)?.name}`}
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
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1f2937', marginBottom: '12px' }}>Choose your ride</h3>
              {rideOptions.map((option) => {
                // Calculate the display fare for this vehicle type
                const getDisplayFare = () => {
                  if (fareEstimate && currentLocation && destinationCoords) {
                    // If we have a fare estimate and the selected ride type matches, show calculated fare
                    if (selectedRide === option.id) {
                      return fareEstimate.total;
                    }
                    // For other vehicle types, estimate based on their base fare difference
                    const baseRateDifference = option.price - rideOptions.find(r => r.id === selectedRide)?.price || 0;
                    return fareEstimate.total + baseRateDifference;
                  }
                  // Fallback to static price if no destination set
                  return option.price;
                };

                return (
                  <div key={option.id} onClick={() => {
                    setSelectedRide(option.id);
                    console.log(`🚗 Switched to ${option.name} ride type`);

                    // 🔄 Immediately recalculate fare with new ride type and live admin settings
                    if (currentLocation && destinationCoords) {
                      showNotification(`🔄 Updating pricing for ${option.name}...`, 'info');
                      calculateFareWithSettings(currentLocation, destinationCoords, option.id)
                        .then(fare => {
                          console.log(`💰 Updated fare for ${option.name}:`, fare);
                          setFareEstimate(fare);
                          showNotification(`✅ ${option.name} price: ${formatPrice(fare.total)}`, 'success');
                        })
                        .catch(error => {
                          console.error('Failed to recalculate fare:', error);
                          showNotification('❌ Failed to update pricing', 'error');
                        });
                    }
                  }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', border: `2px solid ${selectedRide === option.id ? '#3b82f6' : '#e5e7eb'}`, borderRadius: '10px', marginBottom: '8px', cursor: 'pointer', backgroundColor: selectedRide === option.id ? '#eff6ff' : 'white', transition: 'all 0.2s' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ fontSize: '26px', filter: selectedRide === option.id ? 'brightness(1.1)' : 'brightness(0.9)' }}>{option.icon}</div>
                      <div>
                        <div style={{ fontWeight: '600', color: '#1f2937', fontSize: '15px', marginBottom: '1px' }}>{option.name}</div>
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>{option.description} • {option.eta} min</div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: '700', color: '#1f2937', fontSize: '16px' }}>
                        {formatPrice(getDisplayFare())}
                      </div>
                      {currentLocation && destinationCoords && (
                        <div style={{ fontSize: '10px', color: '#6b7280', marginTop: '2px' }}>
                          Base + Distance + Time
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Schedule Toggle */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', padding: '10px 12px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '2px solid #e2e8f0' }}>
              <input type="checkbox" id="scheduleToggle" checked={isScheduled} onChange={handleScheduleToggle} style={{ width: '20px', height: '20px', accentColor: '#3b82f6' }} />
              <label htmlFor="scheduleToggle" style={{ fontSize: '15px', fontWeight: '600', color: '#1f2937', cursor: 'pointer' }}>Schedule this ride for later</label>
            </div>

            {/* Schedule Options */}
            {isScheduled && (
              <div style={{ backgroundColor: '#eff6ff', padding: '14px', borderRadius: '12px', marginBottom: '14px', border: '2px solid #3b82f6' }}>
                <h4 style={{ fontSize: '16px', fontWeight: '700', color: '#1f2937', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>📅 Schedule Your Ride</h4>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '12px' }}>Select Date</label>
                  {renderCalendar()}
                </div>

                {selectedCalendarDate && (
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '12px' }}>Available Time Slots</label>
                    <div style={{ maxHeight: '180px', overflowY: 'auto', backgroundColor: 'white', borderRadius: '12px', padding: '12px', border: '2px solid #e5e7eb', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', position: 'relative', zIndex: 1 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '6px' }}>
                        {timeSlots.slice(0, 32).map((timeSlot, index) => (
                          <button key={index} onClick={() => handleTimeSlotSelect(timeSlot)} style={{ padding: '10px 6px', border: `2px solid ${selectedTimeSlot === timeSlot ? '#3b82f6' : '#e5e7eb'}`, borderRadius: '6px', backgroundColor: selectedTimeSlot === timeSlot ? '#3b82f6' : 'white', color: selectedTimeSlot === timeSlot ? 'white' : '#1f2937', fontSize: '11px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.15s', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minHeight: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onMouseEnter={(e) => { if (selectedTimeSlot !== timeSlot) { e.currentTarget.style.backgroundColor = '#f3f4f6'; e.currentTarget.style.transform = 'scale(1.02)'; } }} onMouseLeave={(e) => { if (selectedTimeSlot !== timeSlot) { e.currentTarget.style.backgroundColor = 'white'; e.currentTarget.style.transform = 'scale(1)'; } }}>{timeSlot}</button>
                        ))}
                      </div>
                      {timeSlots.length > 32 && <div style={{ textAlign: 'center', marginTop: '8px', fontSize: '11px', color: '#6b7280', padding: '4px', backgroundColor: '#f8fafc', borderRadius: '4px' }}>Showing next 32 slots • Scroll for more</div>}
                    </div>
                  </div>
                )}

                {/* Recurring Options */}
                {selectedTimeSlot && (
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>Repeat Options</label>
                    <select value={recurringType} onChange={(e) => setRecurringType(e.target.value)} style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', backgroundColor: 'white', fontWeight: '500' }}>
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
                  <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', padding: '16px', borderRadius: '12px', border: '2px solid #10b981' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <span style={{ fontSize: '20px' }}>✅</span>
                      <span style={{ fontSize: '16px', fontWeight: '700', color: '#1f2937' }}>Ride Scheduled</span>
                    </div>
                    <div style={{ fontSize: '14px', color: '#059669', fontWeight: '600', marginBottom: '8px' }}>
                      📅 {selectedCalendarDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                    <div style={{ fontSize: '14px', color: '#059669', fontWeight: '600', marginBottom: '8px' }}>
                      🕐 {selectedTimeSlot}
                    </div>
                    {recurringType !== 'none' && <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '8px' }}>🔄 Repeats: {recurringType.charAt(0).toUpperCase() + recurringType.slice(1)}</div>}
                    <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '8px', padding: '8px', backgroundColor: 'rgba(59, 130, 246, 0.1)', borderRadius: '6px' }}>💡 We'll send you a notification 15 minutes before your scheduled pickup time.</div>
                  </div>
                )}
              </div>
            )}

            {/* Payment Method Selection */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '2px solid #e2e8f0', cursor: 'pointer' }} onClick={() => setShowPaymentMethods(!showPaymentMethods)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '20px' }}>{paymentMethods.find(p => p.id === selectedPaymentMethod?.id)?.icon}</span>
                  <div>
                    <div style={{ fontWeight: '600', color: '#1f2937', fontSize: '14px' }}>{paymentMethods.find(p => p.id === selectedPaymentMethod?.id)?.name} {paymentMethods.find(p => p.id === selectedPaymentMethod?.id)?.details}</div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>Default payment method</div>
                  </div>
                </div>
                <div style={{ transform: showPaymentMethods ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>⌄</div>
              </div>

              {showPaymentMethods && (
                <div style={{ position: 'absolute', top: '100%', left: '0', right: '0', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', zIndex: 20, margin: '8px 0', overflow: 'hidden', border: '2px solid #e5e7eb' }}>
                  {paymentMethods.map((method) => (
                    <div key={method.id} onClick={() => { setSelectedPaymentMethod(method); setShowPaymentMethods(false); }} style={{ padding: '14px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', borderBottom: '1px solid #f3f4f6', backgroundColor: selectedPaymentMethod?.id === method.id ? '#eff6ff' : 'white' }}>
                      <span style={{ fontSize: '20px' }}>{method.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: '600', color: '#1f2937', fontSize: '14px' }}>{method.name} {method.details}</div>
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>{method.type === 'credit' ? 'Credit Card' : method.type === 'apple_pay' ? 'Apple Pay' : method.type === 'google_pay' ? 'Google Pay' : 'PayPal'}</div>
                      </div>
                      {method.isDefault && <div style={{ fontSize: '10px', backgroundColor: '#10b981', color: 'white', borderRadius: '4px', padding: '2px 6px', fontWeight: '600' }}>DEFAULT</div>}
                    </div>
                  ))}
                  <div style={{ padding: '14px', textAlign: 'center', backgroundColor: '#f8fafc', cursor: 'pointer' }}><span style={{ color: '#3b82f6', fontWeight: '600', fontSize: '14px' }}>➕ Add New Payment Method</span></div>
                </div>
              )}
            </div>

            {/* Enhanced Fare Estimate with Surge Details */}
            {fareEstimate && currentStep === 'booking' && (
              <div style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', marginTop: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>💰 Fare Estimate</h3>
                  <button
                    onClick={() => {
                      if (currentLocation && destinationCoords) {
                        showNotification('🔄 Refreshing prices...', 'info');
                        calculateFareWithSettings(currentLocation, destinationCoords, selectedRide)
                          .then(fare => {
                            console.log('🔄 Manually refreshed pricing:', fare);
                            setFareEstimate(fare);
                            showNotification('✅ Prices updated!', 'success');
                          })
                          .catch(error => {
                            console.error('Failed to refresh pricing:', error);
                            showNotification('❌ Failed to refresh prices', 'error');
                          });
                      }
                    }}
                    style={{
                      background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '6px 12px',
                      fontSize: '12px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    🔄 Refresh
                  </button>
                </div>

                {/* Surge Pricing Alert */}
                {fareEstimate.surge?.isActive && (
                  <div style={{
                    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                    color: 'white',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    marginBottom: '16px',
                    border: '2px solid #fbbf24'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <span style={{ fontSize: '20px' }}>⚡</span>
                      <span style={{ fontWeight: '700', fontSize: '16px' }}>
                        {fareEstimate.surge.multiplier.toFixed(1)}x Surge Pricing Active
                      </span>
                    </div>
                    <div style={{ fontSize: '13px', opacity: 0.9, marginBottom: '8px' }}>
                      {fareEstimate.surge.demandLevel} demand • {fareEstimate.surge.availableDrivers} drivers nearby
                    </div>
                    <div style={{ fontSize: '12px', opacity: 0.8 }}>
                      Factors: {fareEstimate.surge.factors.join(', ')}
                    </div>
                  </div>
                )}

                {/* Fare Breakdown */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Base fare</span>
                    <span>${fareEstimate.baseFare.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Distance ({fareEstimate.distanceMiles.toFixed(1)} mi)</span>
                    <span>${fareEstimate.distanceFare.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Time ({fareEstimate.estimatedMinutes} min)</span>
                    <span>${fareEstimate.timeFare.toFixed(2)}</span>
                  </div>

                  {fareEstimate.surge?.isActive && (
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      color: '#f59b0b',
                      backgroundColor: 'rgba(251, 191, 36, 0.1)',
                      padding: '8px',
                      borderRadius: '6px',
                      fontWeight: '600'
                    }}>
                      <span>Surge pricing ({fareEstimate.surge.multiplier.toFixed(1)}x)</span>
                      <span>+${fareEstimate.surgeAmount.toFixed(2)}</span>
                    </div>
                  )}

                  <div style={{
                    borderTop: '1px solid #e5e7eb',
                    paddingTop: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '18px',
                    fontWeight: '700',
                    color: fareEstimate.surge?.isActive ? '#f59b0b' : '#1f2937'
                  }}>
                    <span>Total</span>
                    <span>${fareEstimate.total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Driver Availability Info */}
                {fareEstimate.surge && (
                  <div style={{
                    marginTop: '12px',
                    padding: '10px',
                    backgroundColor: '#f8fafc',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#6b7280',
                    border: '1px solid #e5e7eb'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span>Available drivers:</span>
                      <span style={{ fontWeight: '600', color: '#1f2937' }}>
                        {fareEstimate.surge.availableDrivers}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span>Demand level:</span>
                      <span style={{
                        fontWeight: '600',
                        color: fareEstimate.surge.demandLevel === 'Critical' ? '#dc2626' :
                               fareEstimate.surge.demandLevel === 'Very High' ? '#ea580c' :
                               fareEstimate.surge.demandLevel === 'High' ? '#f59e0b' :
                               fareEstimate.surge.demandLevel === 'Moderate' ? '#3b82f6' : '#10b981'
                      }}>
                        {fareEstimate.surge.demandLevel}
                      </span>
                    </div>
                    {fareEstimate.surge.pendingRequests > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Pending requests:</span>
                        <span style={{ fontWeight: '600', color: '#1f2937' }}>
                          {fareEstimate.surge.pendingRequests}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Price will likely decrease message */}
                {fareEstimate.surge?.isActive && (
                  <div style={{
                    marginTop: '12px',
                    padding: '10px',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#3b82f6',
                    border: '1px solid #93c5fd',
                    textAlign: 'center'
                  }}>
                    💡 Prices typically return to normal within 10-15 minutes during peak times
                  </div>
                )}
              </div>
            )}

            {/* Payment Method Display */}
            {selectedPaymentMethod && (
              <div style={{ background: 'white', borderRadius: '12px', padding: '16px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', marginTop: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '24px' }}>{selectedPaymentMethod.icon}</span>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '16px' }}>{selectedPaymentMethod.name}</div>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>{selectedPaymentMethod.details}</div>
                </div>
              </div>
            )}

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
                fontSize: '16px',
                fontWeight: '700',
                cursor: destination.trim() ? 'pointer' : 'not-allowed',
                marginTop: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              {isConnected ? '🚀' : '📱'}
              {isScheduled ? 'Schedule Ride' : 'Confirm Ride'} •
              ${formatPrice(rideOptions.find(r => r.id === selectedRide)?.price || 0)}
            </button>
          </>
        )}

        {/* Driver Matched State */}
        {(currentStep === 'matched' || currentStep === 'searching') && (currentRide || rideData) && (
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '36px', animation: 'pulse 2s infinite'
            }}>
              {currentStep === 'searching' ? '🔍' : '✓'}
            </div>
            <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1f2937', marginBottom: '8px' }}>
              {currentStep === 'searching' ? 'Searching for driver...' : 'Driver Found!'}
            </h2>
            <p style={{ color: '#6b7280', marginBottom: '24px' }}>
              {currentStep === 'searching' ? 'This should take just a moment' : `${currentRide?.driver?.name || rideData?.driver?.name} is on the way`}
            </p>

            {(currentStep === 'matched' || currentStep === 'pickup') && ((currentRide && currentRide.driver) || rideData?.driver) && (
              <div style={{ background: '#f8fafc', borderRadius: '16px', padding: '20px', marginBottom: '24px', border: '2px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                  <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>{currentRide?.driver?.photo || rideData?.driver?.photo || '👨‍💼'}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '600', fontSize: '18px', color: '#1f2937' }}>{currentRide?.driver?.name || rideData?.driver?.name}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                      <Star size={16} fill="#fbbf24" color="#fbbf24" />
                      <span style={{ fontWeight: '600', color: '#1f2937' }}>{currentRide?.driver?.rating || rideData?.driver?.rating}</span>
                    </div>
                    <div style={{ fontSize: '14px', color: '#6b7280' }}>{currentRide?.driver?.vehicle?.model || rideData?.driver?.vehicle} • {currentRide?.driver?.vehicle?.color || rideData?.driver?.vehicle?.color}</div>
                  </div>
                </div>

                <div style={{
                  background: realTimeETA && realTimeETA <= 1 ? 'linear-gradient(135deg, #f59b0b 0%, #d97706 100%)' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: 'white', padding: '12px 16px', borderRadius: '8px', textAlign: 'center', position: 'relative', overflow: 'hidden'
                }}>
                  <div style={{ fontSize: '14px', opacity: 0.9 }}>{realTimeETA && realTimeETA <= 1 ? 'Driver Arriving!' : 'Arriving in'}</div>
                  <div style={{ fontSize: '32px', fontWeight: '700' }}>{realTimeETA ?? currentRide?.estimatedArrival ?? rideData?.estimatedArrival} min</div>
                  {driverLocation && (
                    <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '4px' }}>
                      Speed: {driverLocation.speed.toFixed(0)} mph • Distance updating...
                    </div>
                  )}
                  <div style={{ position: 'absolute', bottom: 0, left: 0, height: '3px', background: 'rgba(255,255,255,0.3)', width: `${Math.max(10, 100 - (realTimeETA ?? parseInt(currentRide?.estimatedArrival?.split(' ')[0] ?? rideData?.estimatedArrival?.split(' ')[0] ?? '5')) * 10)}%`, transition: 'width 2s ease-in-out' }} />
                </div>

                {driverLocation && (
                  <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#eff6ff', borderRadius: '8px', border: '2px solid #3b82f6' }}>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>📍 Live Tracking Active</div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>Your driver's location is being tracked in real-time. You'll get notified when they arrive.</div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
                  <button style={{ flex: 1, backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }} onClick={() => { const driver = currentRide?.driver || rideData?.driver; if (driver?.phone) window.open(`tel:${driver.phone}`); }}>
                    <Phone size={16} />Call Driver
                  </button>
                  <button style={{ flex: 1, backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }} onClick={() => setShowMessagePanel(!showMessagePanel)}>
                    <MessageCircle size={16} />Message
                    {rideMessages.length > 0 && (
                      <span style={{ backgroundColor: '#ef4444', color: 'white', borderRadius: '50%', width: '18px', height: '18px', fontSize: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: '4px' }}>{rideMessages.length}</span>
                    )}
                  </button>
                </div>

                {/* Real-time Messaging Panel */}
                {showMessagePanel && (
                  <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '20px', marginTop: '16px', border: '2px solid #e2e8f0', maxHeight: '300px', display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '12px', color: '#1f2937' }}>Chat with {currentRide?.driver?.name || rideData?.driver?.name}</h3>
                    <div style={{ flex: 1, maxHeight: '150px', overflowY: 'auto', marginBottom: '12px', padding: '8px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                      {rideMessages.length === 0 ? (
                        <p style={{ textAlign: 'center', color: '#64748b', fontSize: '14px', margin: '20px 0' }}>No messages yet. Start a conversation!</p>
                      ) : (
                        rideMessages.map((message, index) => (
                          <div key={index} style={{ marginBottom: '8px', padding: '8px 12px', backgroundColor: message.senderName === 'You' ? '#3b82f6' : '#e2e8f0', color: message.senderName === 'You' ? 'white' : '#1f2937', borderRadius: '12px', fontSize: '14px', alignSelf: message.senderName === 'You' ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>
                            <div style={{ fontWeight: '600', fontSize: '12px', marginBottom: '2px' }}>{message.senderName}</div>
                            {message.text}
                          </div>
                        ))
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && sendMessage()} placeholder="Type a message..." style={{ flex: 1, padding: '10px 12px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', outline: 'none' }} />
                      <button onClick={sendMessage} disabled={!newMessage.trim()} style={{ backgroundColor: newMessage.trim() ? '#3b82f6' : '#d1d5db', color: 'white', border: 'none', borderRadius: '8px', padding: '10px 16px', cursor: newMessage.trim() ? 'pointer' : 'not-allowed', fontSize: '14px', fontWeight: '600' }}>Send</button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {currentStep === 'pickup' && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '36px', animation: 'bounce 2s infinite' }}>👋</div>
                <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1f2937', marginBottom: '8px' }}>Driver is Here!</h2>
                <p style={{ color: '#6b7280', marginBottom: '24px' }}>{currentRide?.driver?.name || rideData?.driver?.name} has arrived at your pickup location</p>
                
                {/* Wait Time Display */}
                {waitTimeStart && (
                  <div style={{ 
                    background: waitTimeElapsed > 120 ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)', 
                    color: 'white', 
                    padding: '16px', 
                    borderRadius: '12px', 
                    marginBottom: '20px',
                    border: '2px solid ' + (waitTimeElapsed > 120 ? '#fbbf24' : '#10b981')
                  }}>
                    <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>
                      {waitTimeElapsed <= 120 ? '🆓 Grace Period' : '⏱️ Wait Time Charges'}
                    </div>
                    <div style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>
                      {Math.floor(waitTimeElapsed / 60)}:{(waitTimeElapsed % 60).toString().padStart(2, '0')}
                    </div>
                    {waitTimeElapsed > 120 ? (
                      <div style={{ fontSize: '16px', fontWeight: '600' }}>
                        +${waitTimeCharges.toFixed(2)} wait charges
                      </div>
                    ) : (
                      <div style={{ fontSize: '12px', opacity: 0.8 }}>
                        {120 - waitTimeElapsed} seconds remaining free
                      </div>
                    )}
                  </div>
                )}
                <div style={{ background: '#fef3c7', borderRadius: '16px', padding: '20px', marginBottom: '24px', border: '2px solid #fbbf24' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>{currentRide?.driver?.photo || rideData?.driver?.photo || '👨‍💼'}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '600', fontSize: '18px', color: '#1f2937' }}>{currentRide?.driver?.name || rideData?.driver?.name}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}><Star size={16} fill="#fbbf24" color="#fbbf24" /><span style={{ fontWeight: '600', color: '#1f2937' }}>{currentRide?.driver?.rating || rideData?.driver?.rating}</span></div>
                      <div style={{ fontSize: '14px', color: '#6b7280' }}>{currentRide?.driver?.vehicle?.model || rideData?.driver?.vehicle} • {currentRide?.driver?.vehicle?.color || rideData?.driver?.vehicle?.color}</div>
                    </div>
                  </div>
                  <div style={{ background: '#f59b0b', color: 'white', padding: '12px 16px', borderRadius: '8px', textAlign: 'center', marginBottom: '16px' }}>
                    <div style={{ fontSize: '14px', opacity: 0.9 }}>Look for your driver</div>
                    <div style={{ fontSize: '20px', fontWeight: '700' }}>At pickup location now</div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '14px' }}>
                    <div style={{ background: 'rgba(251, 191, 36, 0.2)', padding: '12px', borderRadius: '8px', textAlign: 'center' }}>
                      <div style={{ fontWeight: '600', color: '#1f2937' }}>Vehicle</div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>{currentRide?.driver?.vehicle?.model || rideData?.driver?.vehicle?.model}</div>
                    </div>
                    <div style={{ background: 'rgba(251, 191, 36, 0.2)', padding: '12px', borderRadius: '8px', textAlign: 'center' }}>
                      <div style={{ fontWeight: '600', color: '#1f2937' }}>Plate</div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>{currentRide?.driver?.vehicle?.plate || rideData?.driver?.vehicle?.plate}</div>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                  <button style={{ flex: 1, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} onClick={() => { const driver = currentRide?.driver || rideData?.driver; if (driver?.phone) window.open(`tel:${driver.phone}`); }}>
                    <Phone size={16} />Call Driver
                  </button>
                  <button style={{ flex: 1, background: '#f1f5f9', color: '#475569', border: '2px solid #e2e8f0', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} onClick={() => setShowMessagePanel(!showMessagePanel)}>
                    <MessageCircle size={16} />Message
                  </button>
                </div>
                <button onClick={() => { 
                  // Stop wait time tracking when trip starts
                  if (waitTimeStart) {
                    console.log('⏱️ Wait time tracking stopped. Total charges: $' + waitTimeCharges.toFixed(2));
                    showNotification(`⏱️ Wait time: ${Math.floor(waitTimeElapsed / 60)}:${(waitTimeElapsed % 60).toString().padStart(2, '0')} - $${waitTimeCharges.toFixed(2)} charged`, 'info');
                  }
                  
                  setCurrentStep('riding'); 
                  showNotification('🚗 Have a safe trip!', 'success'); 
                }} style={{ width: '100%', background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', color: 'white', border: 'none', borderRadius: '12px', padding: '16px', fontSize: '16px', fontWeight: '700', cursor: 'pointer', marginBottom: '12px' }}>
                  🚗 Start Trip
                </button>
                <button onClick={cancelRide} style={{ width: '100%', background: '#ef4444', color: 'white', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '16px', fontWeight: '600', cursor: 'pointer' }}>
                  Cancel Ride
                </button>
              </div>
            )}

            {currentStep === 'riding' && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '36px', animation: 'pulse 2s infinite' }}>🚗</div>
                <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1f2937', marginBottom: '8px' }}>Enjoy Your Ride!</h2>
                <p style={{ color: '#6b7280', marginBottom: '24px' }}>On the way to your destination</p>
                <div style={{ background: '#eff6ff', borderRadius: '16px', padding: '20px', marginBottom: '24px', border: '2px solid #3b82f6' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                    <div style={{ fontSize: '24px' }}>🎯</div>
                    <div style={{ flex: 1, textAlign: 'left' }}>
                      <div style={{ fontWeight: '600', fontSize: '16px', color: '#1f2937' }}>Destination</div>
                      <div style={{ fontSize: '14px', color: '#3b82f6' }}>{destination.length > 30 ? destination.substring(0, 30) + '...' : destination}</div>
                    </div>
                  </div>
                  <div style={{ background: '#3b82f6', color: 'white', padding: '12px 16px', borderRadius: '8px', textAlign: 'center' }}>
                    <div style={{ fontSize: '14px', opacity: 0.9 }}>Estimated Arrival</div>
                    <div style={{ fontSize: '24px', fontWeight: '700' }}>12 min</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                  <button style={{ flex: 1, background: '#f1f5f9', color: '#475569', border: '2px solid #e2e8f0', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} onClick={() => setShowMessagePanel(!showMessagePanel)}>
                    <MessageCircle size={16} />Message
                  </button>
                  <button onClick={() => setShowEmergencyPanel(true)} style={{ flex: 1, background: '#fef2f2', color: '#dc2626', border: '2px solid #fecaca', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    🆘 Emergency
                  </button>
                  <button onClick={() => { const shareText = `I'm in a ride with ${currentRide?.driver?.name || rideData?.driver?.name}. Following my trip to ${destination}. ETA: 12 min`; if (navigator.share) { navigator.share({ title: 'My Trip Status', text: shareText, url: window.location.href }); } else { navigator.clipboard.writeText(shareText); alert('Ride details copied to clipboard!'); } }} style={{ flex: 1, background: '#f1f5f9', color: '#475569', border: '2px solid #e2e8f0', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    📤 Share
                  </button>
                </div>
                <button onClick={handleBookRide} style={{ width: '100%', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white', border: 'none', borderRadius: '12px', padding: '16px', fontSize: '16px', fontWeight: '700', cursor: 'pointer' }}>
                  🎯 Complete Trip
                </button>
              </div>
            )}

            {currentStep === 'completed' && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '36px' }}>✅</div>
                <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1f2937', marginBottom: '8px' }}>Trip Completed!</h2>
                <p style={{ color: '#6b7280', marginBottom: '24px' }}>Thanks for riding with RideFlow</p>
                <div style={{ background: '#f0fdf4', borderRadius: '16px', padding: '20px', marginBottom: '24px', border: '2px solid #bbf7d0' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1f2937', marginBottom: '16px' }}>Trip Summary</h3>
                  <div style={{ fontSize: '14px', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}><span style={{ color: '#6b7280' }}>Base fare:</span><span>$3.50</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}><span style={{ color: '#6b7280' }}>Distance (3.2 mi):</span><span>$8.00</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}><span style={{ color: '#6b7280' }}>Time (18 min):</span><span>$4.50</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#f59e0b' }}><span style={{ color: '#6b7280' }}>Peak hours:</span><span>$2.75</span></div>
                    {waitTimeCharges > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#f59e0b' }}>
                        <span style={{ color: '#6b7280' }}>Wait time ({Math.floor(waitTimeElapsed / 60)}:{(waitTimeElapsed % 60).toString().padStart(2, '0')}):</span>
                        <span>${waitTimeCharges.toFixed(2)}</span>
                      </div>
                    )}
                    <hr style={{ margin: '12px 0', border: '1px solid #bbf7d0' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '16px' }}><span>Subtotal:</span><span>${(18.75 + waitTimeCharges).toFixed(2)}</span></div>
                    {selectedTip > 0 && (
                      <>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}><span style={{ color: '#6b7280' }}>Tip ({selectedTip}%):</span><span>${(((fareBreakdown?.total || 18.75) + waitTimeCharges) * selectedTip / 100).toFixed(2)}</span></div>
                        <hr style={{ margin: '12px 0', border: '1px solid #bbf7d0' }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '18px', color: '#059669' }}><span>Total:</span><span>${(((fareBreakdown?.total || 18.75) + waitTimeCharges) * (1 + selectedTip / 100)).toFixed(2)}</span></div>
                      </>
                    )}
                  </div>
                  <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', padding: '12px', borderRadius: '8px', border: '2px solid #bbf7d0' }}>
                    💳 Charged to {paymentMethods.find(p => p.id === selectedPaymentMethod?.id)?.name} {paymentMethods.find(p => p.id === selectedPaymentMethod?.id)?.details}
                  </div>
                </div>
                <div style={{ background: '#f8fafc', borderRadius: '16px', padding: '20px', marginBottom: '24px', border: '2px solid #e2e8f0' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1f2937', marginBottom: '16px' }}>Rate Your Driver</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>👨‍💼</div>
                    <div>
                      <div style={{ fontWeight: '600', color: '#1f2937' }}>{currentRide?.driver?.name || rideData?.driver?.name}</div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>Great service deserves a tip!</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '16px' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} onClick={() => { showNotification(`⭐ Rated ${star} stars!`, 'success'); }} style={{ background: 'none', border: 'none', fontSize: '32px', cursor: 'pointer', opacity: 0.3, transition: 'opacity 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.opacity = '1'} onMouseLeave={(e) => e.currentTarget.style.opacity = '0.3'}>⭐</button>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                  <button onClick={() => { const newRide: RideHistoryItem = { id: `ride_${Date.now()}`, destination, pickup: 'Current Location', date: new Date().toISOString().split('T')[0], time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), fare: (fareBreakdown?.total || 18.75) * (1 + selectedTip / 100), driver: currentRide?.driver?.name || rideData?.driver?.name, rating: 5.0, status: 'completed' }; setRideHistory([newRide, ...rideHistory]); const receiptData = `RideFlow Receipt\n================\nDate: ${newRide.date} ${newRide.time}\nDriver: ${newRide.driver}\nFrom: ${newRide.pickup}\nTo: ${destination}\n\nTotal: $${((fareBreakdown?.total || 18.75) * (1 + selectedTip / 100)).toFixed(2)}\n\nThank you for riding with RideFlow!`; const blob = new Blob([receiptData], { type: 'text/plain' }); const url = window.URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `RideFlow_Receipt_${newRide.date}_${newRide.time.replace(':', '')}.txt`; a.click(); window.URL.revokeObjectURL(url); showNotification('📧 Receipt downloaded!', 'success'); }} style={{ flex: 1, background: '#f1f5f9', color: '#475569', border: '2px solid #e2e8f0', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    📧 Receipt
                  </button>
                  <button onClick={() => { setDestination(destination); setCurrentStep('booking'); setRideData(null); showNotification('🔄 Ready to book another ride!', 'info'); }} style={{ flex: 1, background: '#f1f5f9', color: '#475569', border: '2px solid #e2e8f0', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    🔄 Repeat
                  </button>
                </div>
                <button onClick={() => { setCurrentStep('booking'); setIsScheduled(false); setScheduleDate(''); setScheduleTime(''); setRecurringType('none'); showNotification('✅ Ready to book another ride!', 'info'); }} style={{ width: '100%', background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', color: 'white', border: 'none', borderRadius: '12px', padding: '16px', fontSize: '16px', fontWeight: '700', cursor: 'pointer' }}>
                  🏠 Book Another Ride
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Ride History Modal */}
      {showRideHistory && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '24px', width: '90%', maxWidth: '400px', maxHeight: '70vh', overflow: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1f2937', margin: 0 }}>📋 Ride History</h3>
              <button onClick={() => setShowRideHistory(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#6b7280' }}>×</button>
            </div>
            <div>
              {rideHistory.map((ride) => (
                <div key={ride.id} style={{ padding: '16px', border: '2px solid #e5e7eb', borderRadius: '12px', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div style={{ fontWeight: '600', color: '#1f2937', fontSize: '15px' }}>{ride.destination.split(',')[0]}</div>
                    <div style={{ fontSize: '14px', fontWeight: '700', color: '#10b981' }}>${ride.fare.toFixed(2)}</div>
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>{ride.date} • {ride.time} • {ride.driver}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Star size={14} fill="#fbbf24" color="#fbbf24" /><span style={{ fontSize: '12px', color: '#6b7280' }}>{ride.rating}</span></div>
                    <button onClick={() => { setDestination(ride.destination); setShowRideHistory(false); }} style={{ marginLeft: 'auto', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', padding: '4px 8px', fontSize: '11px', fontWeight: '600', cursor: 'pointer' }}>Repeat Ride</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Emergency Panel */}
      {showEmergencyPanel && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '24px', width: '90%', maxWidth: '400px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#dc2626', margin: 0 }}>🆘 Emergency</h3>
              <button onClick={() => setShowEmergencyPanel(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#6b7280' }}>×</button>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <button onClick={() => { alert('🚨 Emergency services contacted! Help is on the way.'); setShowEmergencyPanel(false); }} style={{ width: '100%', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '12px', padding: '16px', fontSize: '16px', fontWeight: '700', cursor: 'pointer', marginBottom: '12px' }}>
                🚨 Call Emergency Services
              </button>
              <button onClick={() => { const message = `Emergency! I'm in a ride and need help. My location: [Current GPS Location]. Driver: ${currentRide?.driver?.name || rideData?.driver?.name || 'Unknown'}`; if (navigator.share) { navigator.share({ title: 'Emergency Alert', text: message }); } else { navigator.clipboard.writeText(message); alert('Emergency message copied to clipboard!'); } }} style={{ width: '100%', backgroundColor: '#f59e0b', color: 'white', border: 'none', borderRadius: '12px', padding: '16px', fontSize: '16px', fontWeight: '700', cursor: 'pointer' }}>
                📤 Alert Emergency Contact
              </button>
            </div>
            <div style={{ backgroundColor: '#fef2f2', padding: '16px', borderRadius: '8px', fontSize: '14px', color: '#7f1d1d' }}>
              <strong>Important:</strong> Only use emergency features for real emergencies. Your location will be shared with emergency services and your emergency contacts.
            </div>
          </div>
        </div>
      )}

      {/* Messaging Panel */}
      {showMessaging && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '16px', width: '90%', maxWidth: '400px', height: '500px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderBottom: '2px solid #e5e7eb' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1f2937', margin: 0 }}>💬 Chat with {currentRide?.driver?.name || rideData?.driver?.name || 'Driver'}</h3>
              <button onClick={() => setShowMessaging(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#6b7280' }}>×</button>
            </div>
            <div style={{ flex: 1, padding: '16px', overflowY: 'auto' }}>
              {rideMessages.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#6b7280', marginTop: '50px' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>💬</div>
                  <div>No messages yet</div>
                  <div style={{ fontSize: '14px', marginTop: '8px' }}>Send a message to your driver!</div>
                </div>
              ) : (
                rideMessages.map((msg, index) => (
                  <div key={index} style={{ marginBottom: '12px', display: 'flex', justifyContent: msg.senderName === 'You' ? 'flex-end' : 'flex-start' }}>
                    <div style={{ maxWidth: '70%', padding: '12px', borderRadius: '12px', backgroundColor: msg.senderName === 'You' ? '#3b82f6' : '#f1f5f9', color: msg.senderName === 'You' ? 'white' : '#1f2937' }}>
                      {msg.text}
                    </div>
                  </div>
                ))
              )}
            </div>
            <div style={{ padding: '16px', borderTop: '2px solid #e5e7eb' }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => { setMessages([...messages, { sender: 'rider', text: "I'm waiting at the pickup location" }]); }} style={{ flex: 1, backgroundColor: '#f1f5f9', border: '2px solid #e2e8f0', borderRadius: '8px', padding: '8px', fontSize: '12px', cursor: 'pointer' }}>
                  I'm here
                </button>
                <button onClick={() => { setMessages([...messages, { sender: 'rider', text: "Running 2 minutes late" }]); }} style={{ flex: 1, backgroundColor: '#f1f5f9', border: '2px solid #e2e8f0', borderRadius: '8px', padding: '8px', fontSize: '12px', cursor: 'pointer' }}>
                  Running late
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tip Selection Modal */}
      {showTipSelection && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '24px', width: '90%', maxWidth: '400px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1f2937', margin: 0 }}>💰 Add Tip</h3>
              <button onClick={() => setShowTipSelection(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#6b7280' }}>×</button>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>👨‍💼</div>
                <div>
                  <div style={{ fontWeight: '600', color: '#1f2937' }}>{currentRide?.driver?.name || rideData?.driver?.name}</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Great service deserves a tip!</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '16px' }}>
                {[15, 18, 20, 25].map((tip) => (
                  <button key={tip} onClick={() => setSelectedTip(tip)} style={{ padding: '12px 8px', border: `2px solid ${selectedTip === tip ? '#10b981' : '#e5e7eb'}`, borderRadius: '8px', backgroundColor: selectedTip === tip ? '#10b981' : 'white', color: selectedTip === tip ? 'white' : '#1f2937', fontSize: '14px', fontWeight: '600', cursor: 'pointer', textAlign: 'center' }}>{tip}%</button>
                ))}
              </div>
              <button onClick={() => setSelectedTip(0)} style={{ width: '100%', padding: '12px', border: `2px solid ${selectedTip === 0 ? '#6b7280' : '#e5e7eb'}`, borderRadius: '8px', backgroundColor: selectedTip === 0 ? '#6b7280' : 'white', color: selectedTip === 0 ? 'white' : '#6b7280', fontSize: '14px', fontWeight: '600', cursor: 'pointer', marginBottom: '16px' }}>
                No Tip
              </button>
              {selectedTip > 0 && (
                <div style={{ background: '#f0fdf4', padding: '12px', borderRadius: '8px', border: '2px solid #bbf7d0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Trip total:</span><span>${fareBreakdown?.total.toFixed(2) || '18.75'}</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Tip ({selectedTip}%):</span><span>${((fareBreakdown?.total || 18.75) * selectedTip / 100).toFixed(2)}</span></div>
                  <hr style={{ margin: '8px 0', border: '1px solid #bbf7d0' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700' }}><span>Total:</span><span>${((fareBreakdown?.total || 18.75) * (1 + selectedTip / 100)).toFixed(2)}</span></div>
                </div>
              )}
            </div>
            <button onClick={async () => {
                if (selectedTip > 0 && currentRide && selectedPaymentMethod) {
                  try {
                    const tipAmount = (fareBreakdown?.total || 18.75) * selectedTip / 100;

                    const response = await fetch('/api/payments/tip', { // Updated to use relative path
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${authToken}`
                      },
                      body: JSON.stringify({
                        rideId: currentRide.id,
                        paymentMethodId: selectedPaymentMethod.id,
                        tipAmount: tipAmount
                      })
                    });

                    if (response.ok) {
                      showNotification(`💰 $${tipAmount.toFixed(2)} tip added! Thank you for your generosity.`, 'success');
                      setFareBreakdown(prev => ({ ...prev, tipAmount }));
                    } else {
                      throw new Error('Failed to process tip');
                    }
                  } catch (error) {
                    console.error('Tip processing error:', error);
                    showNotification('❌ Failed to process tip. Please try again.', 'error');
                  }
                } else {
                  showNotification('💰 No tip added', 'info');
                }
                setShowTipSelection(false);
              }} style={{ width: '100%', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '12px', padding: '16px', fontSize: '16px', fontWeight: '700', cursor: 'pointer' }}>
                {selectedTip > 0 ? `Add ${selectedTip}% Tip ($${((fareBreakdown?.total || 18.75) * selectedTip / 100).toFixed(2)})` : 'Continue Without Tip'}
              </button>
          </div>
        </div>
      )}

      <style>
        {`
          @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
          @keyframes pulse { 0% { transform: scale(1); } 50% { transform: scale(1.05); } 100% { transform: scale(1); } }
          @keyframes bounce { 0%, 20%, 53%, 80%, 100% { transform: translate3d(0,0,0); } 40%, 43% { transform: translate3d(0, -8px, 0); } 70% { transform: translate3d(0, -4px, 0); } 90% { transform: translate3d(0, -2px, 0); } }
          @keyframes slideDown { from { opacity: 0; transform: translateX(-50%) translateY(-20px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
          @keyframes slideUp { from { opacity: 1; transform: translateX(-50%) translateY(0); } to { opacity: 0; transform: translateX(-50%) translateY(-20px); } }
        `}
      </style>
    </div>
  );
}