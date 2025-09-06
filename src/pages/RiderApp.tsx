import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Clock, Phone, MessageCircle, Star, User, CreditCard, Menu, Search, Mic, Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';

declare global {
  interface Window {
    google: any;
    initMap: () => void;
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
    ApplePaySession?: any;
    payments?: any;
    Stripe: any;
    stripe: any;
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

interface LocationSuggestion {
  description: string;
  place_id: string;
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
  const [activePanel, setActivePanel] = useState<'none' | 'trips' | 'places' | 'payments' | 'help' | 'settings' | 'add-place' | 'add-payment' | 'edit-profile' | 'booking' | 'tracking' | 'add-card' | 'add-wallet' | 'trip-complete'>('none');
  const [showLiveChat, setShowLiveChat] = useState(false);
  const [showReportIssue, setShowReportIssue] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{id: string, sender: 'user' | 'support', message: string, timestamp: string}>>([
    {id: '1', sender: 'support', message: 'Hi! How can I help you today?', timestamp: new Date().toISOString()}
  ]);
  const [chatInput, setChatInput] = useState('');
  const [selectedPaymentType, setSelectedPaymentType] = useState('credit');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [pickupLocation, setPickupLocation] = useState<Location | null>(null);
  const [destinationLocation, setDestinationLocation] = useState<Location | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<RideOption | null>(null);
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'requesting' | 'matched' | 'booked' | 'cancelled'>('idle');
  const [currentRide, setCurrentRide] = useState<any>(null);
  const [isLoadingPayments, setIsLoadingPayments] = useState(false);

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

  // Initialize Google Maps and load data
  useEffect(() => {
    console.log('🗺️ RiderApp Google Maps initializing');
    initializeGoogleMaps();
    loadPaymentMethods();
    loadVehicleTypes();
    initializeStripe();
    loadUserProfile();
  }, []);

  const loadPaymentMethods = async () => {
    try {
      setPaymentMethods([
        { id: 'card-1', name: 'Credit Card', details: '**** 4242', icon: '💳', isDefault: true, type: 'credit' as const },
        { id: 'apple-pay', name: 'Apple Pay', details: 'Touch ID or Face ID', icon: '🍎', isDefault: false, type: 'apple_pay' as const }
      ]);
      setSelectedPaymentMethod({ id: 'card-1', name: 'Credit Card', details: '**** 4242', icon: '💳', isDefault: true, type: 'credit' as const });
    } catch (error) {
      console.error('Error loading payment methods:', error);
    }
  };

  const loadVehicleTypes = async () => {
    console.log('🚗 Loading vehicle types');
  };

  const initializeStripe = async () => {
    console.log('💳 Initializing Stripe');
  };

  const loadUserProfile = async () => {
    console.log('👤 Loading user profile');
  };

  const initializeGoogleMaps = () => {
    if (typeof window !== 'undefined' && window.google && window.google.maps) {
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
        ]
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
      const autocomplete = new window.google.maps.places.AutocompleteService();
      setAutocompleteService(autocomplete);
    }
  };

  const bookRide = async () => {
    console.log('🚗 Booking ride...');
    setBookingStatus('requesting');
    
    // Simulate booking process
    setTimeout(() => {
      setBookingStatus('matched');
      setCurrentRide({
        id: 'ride-123',
        driver: 'John Doe',
        vehicle: selectedVehicle?.name || 'Standard',
        price: selectedVehicle?.price || 14.50
      });
    }, 2000);
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f8fafc',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      position: 'relative'
    }}>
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
          <button
            onClick={() => setShowMenu(!showMenu)}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '8px',
              padding: '8px',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            <Menu size={20} />
          </button>
          <h1 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>π</h1>
          <span style={{ fontSize: '14px', opacity: 0.9 }}>Your VIP Ride</span>
        </div>
        <button
          onClick={() => setShowProfile(!showProfile)}
          style={{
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
          }}
        >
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
                padding: '12px 50px 12px 44px',
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                fontSize: '16px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => { 
                e.target.style.borderColor = '#3b82f6';
              }}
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
                <div>Loading Map...</div>
              </div>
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

        {/* Advanced Options */}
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
            <>
              <div style={{
                width: '20px',
                height: '20px',
                border: '2px solid rgba(255,255,255,0.3)',
                borderTop: '2px solid white',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }} />
              Processing Payment...
            </>
          ) : bookingStatus === 'requesting' ? (
            <>
              <div style={{
                width: '20px',
                height: '20px',
                border: '2px solid rgba(255,255,255,0.3)',
                borderTop: '2px solid white',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }} />
              Finding Driver...
            </>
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