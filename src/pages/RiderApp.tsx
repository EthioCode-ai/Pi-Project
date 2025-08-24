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

interface LocationSuggestion {
  place_id: string;
  description: string;
  main_text: string;
  secondary_text: string;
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

  const rideOptions: RideOption[] = [
    { id: 'economy', name: 'Economy', description: 'Affordable rides', icon: '🚗', price: 12.50, eta: 8, multiplier: 1.0 },
    { id: 'standard', name: 'Standard', description: 'Reliable everyday rides', icon: '🚙', price: 18.75, eta: 5, multiplier: 1.2 },
    { id: 'premium', name: 'Premium', description: 'High-end vehicles', icon: '🚘', price: 28.90, eta: 7, multiplier: 1.8 },
    { id: 'xl', name: 'XL', description: 'Extra space for groups', icon: '🚐', price: 24.60, eta: 10, multiplier: 1.5 }
  ];

  useEffect(() => {
    initializeGoogleMaps();
  }, []);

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
      }
    });
  };

  const addNearbyDrivers = (mapInstance: any, location: {lat: number, lng: number}) => {
    if (!window.google || !window.google.maps) return;

    const drivers = [
      { lat: location.lat + 0.005, lng: location.lng + 0.003, name: 'Alex R.', eta: '2 min' },
      { lat: location.lat - 0.003, lng: location.lng + 0.007, name: 'Sarah M.', eta: '4 min' },
      { lat: location.lat + 0.008, lng: location.lng - 0.004, name: 'Mike T.', eta: '5 min' },
      { lat: location.lat - 0.007, lng: location.lng - 0.003, name: 'Lisa K.', eta: '6 min' },
      { lat: location.lat + 0.002, lng: location.lng + 0.009, name: 'John D.', eta: '7 min' }
    ];

    drivers.forEach((driver) => {
      const driverMarker = new window.google.maps.Marker({
        position: { lat: driver.lat, lng: driver.lng },
        map: mapInstance,
        title: `${driver.name} - ${driver.eta} away`,
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="14" fill="#10B981" stroke="white" stroke-width="2"/>
              <text x="16" y="21" text-anchor="middle" fill="white" font-size="16">🚗</text>
            </svg>
          `),
          scaledSize: new window.google.maps.Size(32, 32)
        }
      });

      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="padding: 12px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            <div style="font-weight: 600; color: #1f2937; margin-bottom: 4px;">${driver.name}</div>
            <div style="font-size: 12px; color: #10b981; margin-bottom: 4px;">Available • ${driver.eta}</div>
            <div style="font-size: 12px; color: #6b7280;">4.8 ⭐ • Toyota Camry</div>
          </div>
        `
      });

      driverMarker.addListener('click', () => {
        infoWindow.open(mapInstance, driverMarker);
      });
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

  const handleBookRide = () => {
    if (!destination.trim()) return;

    if (isScheduled) {
      if (!selectedCalendarDate || !selectedTimeSlot) {
        alert('Please select both date and time for your scheduled ride');
        return;
      }
      
      // Parse the selected time slot back to create the scheduled datetime
      const [time, period] = selectedTimeSlot.split(' ');
      const [hours, minutes] = time.split(':');
      let hour24 = parseInt(hours);
      
      if (period === 'PM' && hour24 !== 12) {
        hour24 += 12;
      } else if (period === 'AM' && hour24 === 12) {
        hour24 = 0;
      }
      
      const scheduledDateTime = new Date(selectedCalendarDate);
      scheduledDateTime.setHours(hour24, parseInt(minutes), 0, 0);
      
      const now = new Date();
      if (scheduledDateTime <= now) {
        alert('Please select a future date and time');
        return;
      }

      setCurrentStep('searching');
      setTimeout(() => {
        setRideData({
          driver: 'Scheduled Ride',
          rating: null,
          vehicle: 'Will be assigned',
          plate: 'TBD',
          eta: null,
          scheduled: true,
          scheduleDateTime: scheduledDateTime.toLocaleString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          }),
          recurring: recurringType !== 'none' ? recurringType : null
        });
        setCurrentStep('scheduled');
      }, 2000);
    } else {
      // Handle immediate ride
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
    }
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

      {/* Where to? Section */}
      <div style={{
        backgroundColor: 'white',
        padding: '20px',
        borderBottom: '1px solid #e5e7eb'
      }}>
        <div style={{ marginBottom: '16px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '16px'
          }}>
            <h2 style={{ 
              fontSize: '20px', 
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
                borderRadius: '12px',
                padding: '12px',
                color: 'white',
                cursor: isListeningForVoice ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '14px',
                fontWeight: '600',
                boxShadow: isListeningForVoice 
                  ? '0 2px 8px rgba(239, 68, 68, 0.3)' 
                  : '0 2px 8px rgba(59, 130, 246, 0.3)',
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
              placeholder="Enter destination address or say 'Hey Pi, book me a ride to downtown'"
              style={{
                width: '100%',
                padding: '16px 16px 16px 48px',
                border: `2px solid ${showSuggestions ? '#3b82f6' : '#e5e7eb'}`,
                borderRadius: showSuggestions ? '12px 12px 0 0' : '12px',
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
        height: '35vh', 
        position: 'relative', 
        backgroundColor: '#e5e7eb',
        margin: '20px',
        borderRadius: '16px',
        border: '3px solid #e5e7eb',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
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
        height: '35vh',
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

            {/* Schedule Toggle */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '16px',
              padding: '12px 16px',
              backgroundColor: '#f8fafc',
              borderRadius: '12px',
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
                padding: '20px',
                borderRadius: '16px',
                marginBottom: '20px',
                border: '2px solid #3b82f6'
              }}>
                <h4 style={{
                  fontSize: '18px',
                  fontWeight: '700',
                  color: '#1f2937',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  📅 Schedule Your Ride
                </h4>

                {/* Calendar Picker */}
                <div style={{ marginBottom: '24px' }}>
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

            {/* Book Button */}
            <button
              onClick={handleBookRide}
              disabled={!destination.trim() || (isScheduled && (!selectedCalendarDate || !selectedTimeSlot))}
              style={{
                width: '100%',
                background: (destination.trim() && (!isScheduled || (selectedCalendarDate && selectedTimeSlot))) 
                  ? isScheduled 
                    ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' 
                    : 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)'
                  : '#d1d5db',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                padding: '16px',
                fontSize: '16px',
                fontWeight: '700',
                cursor: (destination.trim() && (!isScheduled || (selectedCalendarDate && selectedTimeSlot))) ? 'pointer' : 'not-allowed',
                transition: 'all 0.2s',
                boxShadow: (destination.trim() && (!isScheduled || (selectedCalendarDate && selectedTimeSlot))) 
                  ? isScheduled 
                    ? '0 6px 20px rgba(16, 185, 129, 0.4)' 
                    : '0 6px 20px rgba(59, 130, 246, 0.4)' 
                  : 'none'
              }}
            >
              {isScheduled 
                ? selectedCalendarDate && selectedTimeSlot 
                  ? `📅 Schedule for ${selectedTimeSlot}` 
                  : '📅 Select Date & Time'
                : `🚗 Book ${rideOptions.find(r => r.id === selectedRide)?.name}`
              }
            </button>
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
                fontSize: '14px',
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
                fontSize: '14px',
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