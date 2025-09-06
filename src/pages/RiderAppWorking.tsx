import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Clock, Phone, MessageCircle, Star, User, CreditCard, Menu, Search, Mic, Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import DateTimePicker from '../components/DateTimePicker';
import { saveScheduledRide } from '../components/ScheduledRidesManager';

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
  isPool?: boolean;
  maxPassengers?: number;
  isScheduleable?: boolean;
  isAccessible?: boolean;
  isEco?: boolean;
  isPremium?: boolean;
  features?: string[];
  carbonOffset?: number;
}

interface PaymentMethod {
  id: string;
  type: 'credit' | 'debit' | 'apple_pay' | 'google_pay' | 'paypal';
  name: string;
  details: string;
  icon: string;
  isDefault?: boolean;
}

interface Location {
  lat: number;
  lng: number;
}

export default function RiderAppWorking() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [currentLocation, setCurrentLocation] = useState<Location | null>({ lat: 36.368348, lng: -94.254056 });
  const [destination, setDestination] = useState<string>('');
  const [selectedRide, setSelectedRide] = useState<string>('standard');
  const [isMapLoaded, setIsMapLoaded] = useState(true);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<RideOption | null>(null);
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'requesting' | 'matched' | 'booked' | 'cancelled'>('idle');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  
  // Google Maps and Voice Search state
  const [isListening, setIsListening] = useState(false);
  const [pickupLocation, setPickupLocation] = useState<Location | null>(null);
  const [pickupMarker, setPickupMarker] = useState<any>(null);
  const [autocompleteService, setAutocompleteService] = useState<any>(null);
  
  // Scheduling state - hidden from UI but functional
  const [isSchedulingMode, setIsSchedulingMode] = useState(false);
  const [scheduledDateTime, setScheduledDateTime] = useState<Date | null>(null);
  const [showSchedulePicker, setShowSchedulePicker] = useState(false);
  const [scheduleConfirmation, setScheduleConfirmation] = useState<any>(null);

  const [rideOptions, setRideOptions] = useState<RideOption[]>([
    { id: 'pool', name: 'Pi Pool', description: 'Share with others • Eco-friendly • Save 40%', icon: '👥', price: 8.50, eta: 12, multiplier: 0.7, hasSurge: false, surgeMultiplier: 1.0, isPool: true, maxPassengers: 3, isEco: true, carbonOffset: 2.4, features: ['Shared ride', 'Eco-friendly', 'Budget option'] },
    { id: 'economy', name: 'Economy', description: 'Compact cars • Budget-friendly', icon: '🚗', price: 12.50, eta: 8, multiplier: 1.0, hasSurge: false, surgeMultiplier: 1.0, isScheduleable: true, carbonOffset: 1.8 },
    { id: 'standard', name: 'Standard', description: 'Mid-size sedans • Comfortable', icon: '🚙', price: 14.50, eta: 5, multiplier: 1.2, hasSurge: false, surgeMultiplier: 1.0, isScheduleable: true, carbonOffset: 2.1 },
    { id: 'accessible', name: 'Accessible', description: 'Wheelchair accessible • Extra space', icon: '♿', price: 16.90, eta: 8, multiplier: 1.35, hasSurge: false, surgeMultiplier: 1.0, isAccessible: true, features: ['Wheelchair accessible', 'Extra space', 'Trained drivers'] },
    { id: 'xl', name: 'XL', description: 'SUVs & minivans • Up to 6 passengers', icon: '🚐', price: 18.75, eta: 10, multiplier: 1.5, hasSurge: false, surgeMultiplier: 1.0, maxPassengers: 6, isScheduleable: true, carbonOffset: 3.2 },
    { id: 'green', name: 'Green', description: 'Electric & hybrid • Zero emissions', icon: '🔋', price: 15.90, eta: 7, multiplier: 1.28, hasSurge: false, surgeMultiplier: 1.0, isEco: true, carbonOffset: 0, features: ['Zero emissions', 'Electric/Hybrid', 'Eco-conscious'] },
    { id: 'premium', name: 'Premium', description: 'Luxury sedans • Premium experience', icon: '🏎️', price: 22.90, eta: 7, multiplier: 1.8, hasSurge: false, surgeMultiplier: 1.0, isPremium: true, isScheduleable: true, features: ['Luxury vehicles', 'Premium amenities', 'Top-rated drivers'] },
    { id: 'business', name: 'Business', description: 'Executive cars • Wi-Fi • Receipts', icon: '💼', price: 28.50, eta: 6, multiplier: 2.3, hasSurge: false, surgeMultiplier: 1.0, isPremium: true, isScheduleable: true, features: ['Executive service', 'Wi-Fi included', 'Business receipts', 'Professional drivers'] }
  ]);

  // Initialize app
  useEffect(() => {
    console.log('🗺️ RiderAppWorking Google Maps initializing');
    initializeGoogleMaps();
    loadPaymentMethods();
  }, []);

  const loadPaymentMethods = () => {
    const methods: PaymentMethod[] = [
      { id: 'card-1', name: 'Credit Card', details: '**** 4242', icon: '💳', isDefault: true, type: 'credit' },
      { id: 'apple-pay', name: 'Apple Pay', details: 'Touch ID or Face ID', icon: '🍎', isDefault: false, type: 'apple_pay' }
    ];
    setPaymentMethods(methods);
    setSelectedPaymentMethod(methods[0]);
  };

  const initializeGoogleMaps = () => {
    if (typeof window !== 'undefined' && window.google && window.google.maps && mapRef.current) {
      const defaultLocation = { lat: 36.368348, lng: -94.254056 }; // Bentonville, AR
      
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        zoom: 13,
        center: defaultLocation,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ],
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false
      });
      
      setMap(mapInstance);
      setCurrentLocation(defaultLocation);
      setPickupLocation(defaultLocation);
      setIsMapLoaded(true);

      // Add pickup marker
      const marker = new window.google.maps.Marker({
        position: defaultLocation,
        map: mapInstance,
        title: 'Pickup Location',
        draggable: true,
        icon: {
          url: 'data:image/svg+xml;base64,' + btoa(`
            <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="12" fill="#ef4444" stroke="#fff" stroke-width="2"/>
              <circle cx="16" cy="16" r="4" fill="#fff"/>
            </svg>
          `),
          scaledSize: new window.google.maps.Size(32, 32),
          anchor: new window.google.maps.Point(16, 16)
        }
      });
      
      setPickupMarker(marker);

      // Initialize autocomplete service
      if (window.google.maps.places) {
        const autocomplete = new window.google.maps.places.AutocompleteService();
        setAutocompleteService(autocomplete);
      }

      // Add marker drag listener
      marker.addListener('dragend', () => {
        const position = marker.getPosition();
        if (position) {
          const newLocation = {
            lat: position.lat(),
            lng: position.lng()
          };
          setPickupLocation(newLocation);
          setCurrentLocation(newLocation);
          console.log('📍 Pickup moved to:', newLocation);
        }
      });

      console.log('✅ Google Maps initialized successfully');
    } else {
      console.log('⏳ Google Maps API not ready, retrying...');
      setTimeout(initializeGoogleMaps, 1000);
    }
  };

  const startVoiceSearch = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech recognition is not supported in this browser');
      return;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      console.log('🎤 Voice search started');
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setDestination(transcript);
      console.log('🎤 Voice input:', transcript);
    };

    recognition.onerror = (event: any) => {
      console.error('🎤 Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      console.log('🎤 Voice search ended');
    };

    recognition.start();
  };

  const bookRide = async () => {
    console.log('🚗 Booking ride...');
    
    // Check if this is a scheduled ride
    if (isSchedulingMode && scheduledDateTime && selectedVehicle) {
      return await bookScheduledRide();
    }
    
    // Regular immediate booking
    setBookingStatus('requesting');
    
    // Simulate booking process
    setTimeout(() => {
      setBookingStatus('matched');
    }, 2000);
  };

  const bookScheduledRide = async () => {
    if (!selectedVehicle || !scheduledDateTime || !destination || !currentLocation) {
      console.error('Missing required data for scheduled ride');
      return;
    }

    setIsProcessingPayment(true);
    
    try {
      console.log('📅 Booking scheduled ride via API...');
      
      // Prepare API request data
      const rideRequestData = {
        pickup: {
          coordinates: currentLocation,
          address: 'Current Location' // In real app, would reverse geocode
        },
        destination: {
          coordinates: { lat: currentLocation.lat + 0.01, lng: currentLocation.lng + 0.01 }, // Mock destination coords
          address: destination
        },
        rideType: selectedVehicle.id,
        scheduledTime: scheduledDateTime.toISOString(),
        paymentMethodId: selectedPaymentMethod?.id || 'default',
        riderPreferences: {
          isScheduled: true,
          vehiclePreference: selectedVehicle.id
        }
      };

      // Call the existing API endpoint
      const response = await fetch('/api/rides/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken') || 'demo-token'}`
        },
        body: JSON.stringify(rideRequestData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to schedule ride');
      }

      const result = await response.json();
      console.log('✅ Scheduled ride created via API:', result);
      
      // Also save to localStorage for the management interface
      const scheduledRide = {
        pickupAddress: 'Current Location',
        destinationAddress: destination,
        scheduledTime: scheduledDateTime,
        vehicleType: selectedVehicle.name,
        vehicleIcon: selectedVehicle.icon,
        estimatedFare: selectedVehicle.price,
        status: 'scheduled' as const,
        paymentMethod: selectedPaymentMethod?.name || 'Credit Card'
      };
      
      const savedRide = saveScheduledRide(scheduledRide);
      
      // Set confirmation data
      setScheduleConfirmation({
        rideId: result.ride?.id || savedRide.id,
        scheduledTime: scheduledDateTime,
        vehicleType: selectedVehicle.name,
        vehicleIcon: selectedVehicle.icon,
        estimatedFare: selectedVehicle.price,
        pickupAddress: 'Current Location',
        destinationAddress: destination,
        paymentMethod: selectedPaymentMethod?.name || 'Credit Card'
      });

      console.log('✅ Scheduled ride booked successfully!');
      
      // Reset form
      setIsSchedulingMode(false);
      setScheduledDateTime(null);
      setDestination('');
      
      // Show success for 3 seconds
      setTimeout(() => {
        setScheduleConfirmation(null);
      }, 3000);
      
    } catch (error) {
      console.error('❌ Error booking scheduled ride:', error);
      
      // Fallback to localStorage-only booking for demo
      console.log('📝 Falling back to demo mode...');
      const scheduledRide = {
        pickupAddress: 'Current Location',
        destinationAddress: destination,
        scheduledTime: scheduledDateTime,
        vehicleType: selectedVehicle.name,
        vehicleIcon: selectedVehicle.icon,
        estimatedFare: selectedVehicle.price,
        status: 'scheduled' as const,
        paymentMethod: selectedPaymentMethod?.name || 'Credit Card'
      };
      
      const savedRide = saveScheduledRide(scheduledRide);
      
      setScheduleConfirmation({
        rideId: savedRide.id,
        scheduledTime: scheduledDateTime,
        vehicleType: selectedVehicle.name,
        vehicleIcon: selectedVehicle.icon,
        estimatedFare: selectedVehicle.price,
        pickupAddress: 'Current Location',
        destinationAddress: destination,
        paymentMethod: selectedPaymentMethod?.name || 'Credit Card'
      });
      
      setTimeout(() => {
        setScheduleConfirmation(null);
      }, 3000);
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const toggleSchedulingMode = () => {
    if (!selectedVehicle?.isScheduleable) {
      console.log('Selected vehicle is not scheduleable');
      return;
    }
    
    setIsSchedulingMode(!isSchedulingMode);
    if (!isSchedulingMode) {
      setScheduledDateTime(null);
    }
  };

  const handleScheduleTimeChange = (date: Date | null) => {
    setScheduledDateTime(date);
    console.log('Schedule time selected:', date);
  };

  // Helper function to get minimum booking time (30 minutes from now)
  const getMinScheduleTime = () => {
    const now = new Date();
    return new Date(now.getTime() + 30 * 60 * 1000); // 30 minutes from now
  };

  // Helper function to get maximum booking time (30 days from now)
  const getMaxScheduleTime = () => {
    const now = new Date();
    return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days from now
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f8fafc',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      position: 'relative'
    }}>
      {/* CSS Animation for microphone pulse */}
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
      `}</style>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '16px 20px',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button style={{
            background: 'rgba(255,255,255,0.2)',
            border: 'none',
            borderRadius: '8px',
            padding: '8px',
            color: 'white',
            cursor: 'pointer'
          }}>
            <Menu size={20} />
          </button>
          <h1 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>π</h1>
          <span style={{ fontSize: '14px', opacity: 0.9 }}>Your VIP Ride</span>
        </div>
        <button style={{
          background: 'rgba(255,255,255,0.2)',
          border: 'none',
          borderRadius: '50%',
          width: '40px',
          height: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          cursor: 'pointer'
        }}>
          <User size={20} />
        </button>
      </div>

      <div style={{ padding: '20px' }}>
        {/* Where to? */}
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
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Tell me where you'd like to go..."
              style={{
                width: '100%',
                padding: '12px 80px 12px 44px',
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                fontSize: '16px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => { 
                e.target.style.borderColor = '#3b82f6';
              }}
              onBlur={(e) => { 
                e.target.style.borderColor = '#e5e7eb';
              }}
            />
            <button
              onClick={startVoiceSearch}
              style={{
                position: 'absolute',
                right: '44px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: isListening ? '#ef4444' : '#f3f4f6',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <Mic 
                size={16} 
                style={{ 
                  color: isListening ? 'white' : '#6b7280',
                  animation: isListening ? 'pulse 1s infinite' : 'none'
                }} 
              />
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
            />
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
                <div>Loading Google Maps...</div>
              </div>
            </div>
          )}

          {/* Pickup location info overlay */}
          {isMapLoaded && pickupLocation && (
            <div style={{
              position: 'absolute',
              top: '16px',
              left: '16px',
              right: '16px',
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              padding: '12px',
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              backdropFilter: 'blur(10px)'
            }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#1f2937'
              }}>
                <MapPin size={16} style={{ color: '#ef4444' }} />
                Drag the red pin to adjust your pickup location
              </div>
            </div>
          )}
        </div>

        {/* Current Location Info */}
        {currentLocation && (
          <div style={{ 
            backgroundColor: 'white', 
            padding: '16px', 
            borderRadius: '16px', 
            marginBottom: '16px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px',
              marginBottom: '12px'
            }}>
              <MapPin size={20} style={{ color: '#ef4444' }} />
              <span style={{ fontWeight: '600' }}>Pickup Location</span>
              <button style={{
                marginLeft: 'auto',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '8px 16px',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer'
              }}>
                Use My Location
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
                Current Pickup Location
              </div>
              <div style={{ fontSize: '12px' }}>
                Lat: {currentLocation.lat.toFixed(6)}, Lng: {currentLocation.lng.toFixed(6)}
              </div>
              <div style={{ fontSize: '12px', marginTop: '8px', fontStyle: 'italic' }}>
                💡 Tip: Drag the red pin on the map to adjust your exact pickup spot
              </div>
            </div>
          </div>
        )}

        {/* TRANSFORMATIVE RIDE OPTIONS */}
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
                console.log('Vehicle selected:', option);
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
                backgroundColor: selectedRide === option.id ? '#eff6ff' : 'white',
                position: 'relative'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ fontSize: '24px' }}>{option.icon}</div>
                <div>
                  <div style={{ 
                    fontWeight: '600', 
                    color: '#1f2937',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    flexWrap: 'wrap'
                  }}>
                    {option.name}
                    {option.isEco && (
                      <span style={{ fontSize: '10px', color: '#10b981', backgroundColor: '#ecfdf5', padding: '2px 6px', borderRadius: '12px', fontWeight: '700' }}>
                        🌱 ECO
                      </span>
                    )}
                    {option.isPremium && (
                      <span style={{ fontSize: '10px', color: '#7c2d12', backgroundColor: '#fef7ed', padding: '2px 6px', borderRadius: '12px', fontWeight: '700' }}>
                        ✨ PREMIUM
                      </span>
                    )}
                    {option.isAccessible && (
                      <span style={{ fontSize: '10px', color: '#1e40af', backgroundColor: '#eff6ff', padding: '2px 6px', borderRadius: '12px', fontWeight: '700' }}>
                        ♿ ACCESSIBLE
                      </span>
                    )}
                    {option.isPool && (
                      <span style={{ fontSize: '10px', color: '#7c2d12', backgroundColor: '#fef7ed', padding: '2px 6px', borderRadius: '12px', fontWeight: '700' }}>
                        👥 SHARE
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>{option.description}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', flexWrap: 'wrap' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>{option.eta} min away</div>
                    {option.carbonOffset !== undefined && (
                      <div style={{ 
                        fontSize: '10px', 
                        color: '#059669', 
                        backgroundColor: '#ecfdf5',
                        padding: '2px 6px',
                        borderRadius: '8px',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '2px'
                      }}>
                        🌍 {option.carbonOffset === 0 ? 'Zero CO₂' : `-${option.carbonOffset}kg CO₂`}
                      </div>
                    )}
                    {option.maxPassengers && option.maxPassengers > 1 && (
                      <div style={{ 
                        fontSize: '10px', 
                        color: '#6366f1', 
                        backgroundColor: '#f0f9ff',
                        padding: '2px 6px',
                        borderRadius: '8px',
                        fontWeight: '600'
                      }}>
                        👤 Up to {option.maxPassengers}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ 
                  fontWeight: '700', 
                  color: '#1f2937', 
                  fontSize: '16px' 
                }}>
                  ${option.price.toFixed(2)}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Payment Method */}
        {selectedPaymentMethod && (
          <div style={{ 
            backgroundColor: 'white', 
            padding: '16px', 
            borderRadius: '16px', 
            marginBottom: '16px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            cursor: 'pointer'
          }}>
            <span style={{ fontSize: '24px' }}>{selectedPaymentMethod.icon}</span>
            <div>
              <div style={{ fontWeight: '600' }}>{selectedPaymentMethod.name}</div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>{selectedPaymentMethod.details}</div>
            </div>
          </div>
        )}

        {/* ADVANCED OPTIONS */}
        <div style={{ 
          backgroundColor: '#f0f9ff', 
          padding: '20px', 
          borderRadius: '16px', 
          marginBottom: '16px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          border: '2px solid #3b82f6'
        }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#1e40af' }}>
            ⚡ Advanced Options
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              padding: '12px',
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              borderRadius: '8px',
              cursor: 'pointer'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '20px' }}>📅</span>
                <span style={{ fontWeight: '600' }}>Schedule for Later</span>
              </div>
              <span style={{ fontSize: '12px', backgroundColor: '#10b981', color: 'white', padding: '4px 8px', borderRadius: '12px' }}>
                Available
              </span>
            </div>
            
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              padding: '12px',
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              borderRadius: '8px',
              cursor: 'pointer'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '20px' }}>🛣️</span>
                <span style={{ fontWeight: '600' }}>Multiple Stops</span>
              </div>
              <span style={{ fontSize: '12px', backgroundColor: '#10b981', color: 'white', padding: '4px 8px', borderRadius: '12px' }}>
                Add Stops
              </span>
            </div>
            
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              padding: '12px',
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              borderRadius: '8px',
              cursor: 'pointer'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '20px' }}>🛡️</span>
                <span style={{ fontWeight: '600' }}>Share Trip (Safety)</span>
              </div>
              <span style={{ fontSize: '12px', backgroundColor: '#ef4444', color: 'white', padding: '4px 8px', borderRadius: '12px' }}>
                Live Track
              </span>
            </div>
          </div>
        </div>

        {/* Book Ride Button */}
        <button
          onClick={bookRide}
          disabled={bookingStatus === 'requesting' || isProcessingPayment || !destination.trim() || !currentLocation || !selectedVehicle}
          style={{
            width: '100%',
            background: (destination.trim() && currentLocation && selectedVehicle) 
              ? 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' 
              : '#d1d5db',
            color: 'white',
            border: 'none',
            borderRadius: '16px',
            padding: '18px',
            fontSize: '18px',
            fontWeight: '700',
            cursor: (destination.trim() && currentLocation && selectedVehicle) ? 'pointer' : 'not-allowed',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginTop: '16px'
          }}
        >
          {isProcessingPayment ? (
            'Processing Payment...'
          ) : bookingStatus === 'requesting' ? (
            'Finding Driver...'
          ) : (
            <>
              {selectedPaymentMethod?.type === 'apple_pay' && '🍎'}
              {selectedPaymentMethod?.type === 'google_pay' && '🟢'}
              {(selectedPaymentMethod?.type === 'credit' || selectedPaymentMethod?.type === 'debit') && '💳'}
              {' '}Book {selectedVehicle?.name || 'Ride'}
            </>
          )}
        </button>
      </div>
    </div>
  );
}