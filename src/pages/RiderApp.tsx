import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  Navigation,
  Clock,
  User,
  Phone,
  MessageCircle,
  Star,
  CreditCard,
  Settings,
  Menu,
  X,
  ChevronDown,
  Search,
  Plus,
  Home,
  Briefcase,
  Heart,
  AlertTriangle,
  Shield,
  DollarSign,
  Bell,
  Moon,
  Sun
} from 'lucide-react';

interface Location {
  lat: number;
  lng: number;
  address?: string;
}

interface Driver {
  id: string;
  name: string;
  rating: number;
  vehicleType: string;
  licensePlate: string;
  estimatedArrival: number;
  location: Location;
  photo?: string;
}

interface RideRequest {
  id: string;
  pickupLocation: Location;
  destination: Location;
  rideType: string;
  estimatedFare: number;
  estimatedTime: number;
}

const RiderApp: React.FC = () => {
  // Authentication & User State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userToken, setUserToken] = useState<string>('');
  const [userProfile, setUserProfile] = useState({
    id: '550e8400-e29b-41d4-a716-446655440002',
    name: 'Test Rider',
    email: 'test@rider.com',
    phone: '+1 (555) 123-4567',
    rating: 4.8,
    completedRides: 47
  });

  // Location & Map State
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [pickupLocation, setPickupLocation] = useState<Location | null>(null);
  const [destination, setDestination] = useState<Location | null>(null);
  const [pickupAddress, setPickupAddress] = useState('');
  const [destinationAddress, setDestinationAddress] = useState('');

  // Ride State
  const [rideStatus, setRideStatus] = useState<'idle' | 'requesting' | 'matched' | 'pickup' | 'inRide' | 'completed'>('idle');
  const [currentRide, setCurrentRide] = useState<RideRequest | null>(null);
  const [assignedDriver, setAssignedDriver] = useState<Driver | null>(null);
  const [rideType, setRideType] = useState('standard');
  const [estimatedFare, setEstimatedFare] = useState(0);
  const [estimatedTime, setEstimatedTime] = useState(0);

  // UI State
  const [showMenu, setShowMenu] = useState(false);
  const [showRideOptions, setShowRideOptions] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('card');
  const [savedLocations, setSavedLocations] = useState([
    { id: '1', name: 'Home', address: '123 Main St, Bentonville, AR', type: 'home' },
    { id: '2', name: 'Work', address: '702 SW 8th St, Bentonville, AR', type: 'work' },
    { id: '3', name: 'XNA Airport', address: 'Northwest Arkansas Regional Airport, Bentonville, AR', type: 'airport' }
  ]);

  // Settings State
  const [appSettings, setAppSettings] = useState({
    pushNotifications: true,
    darkMode: false,
    locationServices: true,
    shareLocation: true,
    voiceInstructions: true,
    hapticFeedback: true,
    autoAcceptBookings: false,
    emergencyFeatures: true
  });

  // WebSocket for real-time updates
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Auto-authenticate with test token
    const token = 'test-rider-token';
    setUserToken(token);
    setIsAuthenticated(true);

    // Get current location
    getCurrentLocation();

    // Connect to WebSocket
    connectWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCurrentLocation(location);
          setPickupLocation(location);
          reverseGeocode(location, setPickupAddress);
        },
        (error) => {
          console.error('Location error:', error);
          // Default to Bentonville, AR
          const defaultLocation = { lat: 36.3729, lng: -94.2088 };
          setCurrentLocation(defaultLocation);
          setPickupLocation(defaultLocation);
          setPickupAddress('Bentonville, AR');
        }
      );
    }
  };

  const connectWebSocket = () => {
    try {
      const wsUrl = `ws://${window.location.hostname}:3001`;
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log('Rider WebSocket connected');
        // Register as rider
        wsRef.current?.send(JSON.stringify({
          type: 'register',
          userType: 'rider',
          userId: userProfile.id,
          token: 'test-rider-token'
        }));
      };

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          handleWebSocketMessage(data);
        } catch (error) {
          console.error('WebSocket message error:', error);
        }
      };

      wsRef.current.onclose = () => {
        console.log('Rider WebSocket disconnected');
        // Reconnect after 3 seconds
        setTimeout(connectWebSocket, 3000);
      };

      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
    } catch (error) {
      console.error('WebSocket connection error:', error);
    }
  };

  const handleWebSocketMessage = (data: any) => {
    switch (data.type) {
      case 'driver_matched':
        setAssignedDriver(data.driver);
        setRideStatus('matched');
        showNotification('🚗 Driver found! ' + data.driver.name + ' is on the way');
        break;
      case 'driver_arrived':
        setRideStatus('pickup');
        showNotification('🎯 Your driver has arrived!');
        break;
      case 'ride_started':
        setRideStatus('inRide');
        showNotification('🚀 Your ride has started');
        break;
      case 'ride_completed':
        setRideStatus('completed');
        showNotification('✅ Ride completed! Thank you for using RideFlow');
        break;
      case 'driver_location_update':
        if (assignedDriver) {
          setAssignedDriver(prev => prev ? { ...prev, location: data.location } : null);
        }
        break;
    }
  };

  const reverseGeocode = async (location: Location, setAddress: (address: string) => void) => {
    try {
      // Use a simple geocoding service or mock it
      const mockAddresses = [
        'Downtown Bentonville, AR',
        'Walmart Headquarters, Bentonville, AR',
        'Crystal Bridges Museum, Bentonville, AR',
        'Main Street, Bentonville, AR',
        'Northwest Arkansas Regional Airport'
      ];
      const randomAddress = mockAddresses[Math.floor(Math.random() * mockAddresses.length)];
      setAddress(randomAddress);
    } catch (error) {
      setAddress('Unknown Location');
    }
  };

  const calculateFare = (pickup: Location, dest: Location, rideType: string) => {
    // Simple distance calculation
    const distance = Math.sqrt(
      Math.pow(dest.lat - pickup.lat, 2) + Math.pow(dest.lng - pickup.lng, 2)
    ) * 69; // Rough miles conversion

    const baseFare = 2.50;
    const perMileRate = rideType === 'premium' ? 2.50 : rideType === 'xl' ? 2.20 : 1.85;
    const bookingFee = 1.50;

    return Math.round((baseFare + (distance * perMileRate) + bookingFee) * 100) / 100;
  };

  const requestRide = async () => {
    if (!pickupLocation || !destination) {
      showNotification('❌ Please set both pickup and destination', 'error');
      return;
    }

    setRideStatus('requesting');
    showNotification('🔍 Finding nearby drivers...');

    const fare = calculateFare(pickupLocation, destination, rideType);
    const time = Math.round(Math.random() * 15 + 5); // 5-20 minutes

    setEstimatedFare(fare);
    setEstimatedTime(time);

    try {
      const response = await fetch('/api/rides/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`
        },
        body: JSON.stringify({
          pickupLocation,
          destination,
          rideType,
          riderId: userProfile.id,
          estimatedFare: fare
        })
      });

      if (response.ok) {
        const rideData = await response.json();
        setCurrentRide(rideData);

        // Send WebSocket message
        wsRef.current?.send(JSON.stringify({
          type: 'ride_request',
          rideId: rideData.id,
          pickupLocation,
          destination,
          rideType,
          riderId: userProfile.id
        }));
      } else {
        setRideStatus('idle');
        showNotification('❌ Failed to request ride', 'error');
      }
    } catch (error) {
      console.error('Ride request error:', error);
      setRideStatus('idle');
      showNotification('❌ Network error. Please try again.', 'error');
    }
  };

  const cancelRide = () => {
    if (currentRide) {
      wsRef.current?.send(JSON.stringify({
        type: 'cancel_ride',
        rideId: currentRide.id,
        riderId: userProfile.id
      }));
    }

    setRideStatus('idle');
    setCurrentRide(null);
    setAssignedDriver(null);
    showNotification('🚫 Ride cancelled');
  };

  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
      color: white;
      padding: 12px 24px;
      border-radius: 25px;
      font-weight: 600;
      font-size: 14px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      z-index: 10000;
      animation: slideDown 0.3s ease-out;
    `;

    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
    }, 4000);
  };

  const setQuickDestination = (location: any) => {
    const coords = location.type === 'airport'
      ? { lat: 36.2819, lng: -94.3069 }
      : location.type === 'work'
      ? { lat: 36.3653, lng: -94.2108 }
      : { lat: 36.3729, lng: -94.2088 };

    setDestination(coords);
    setDestinationAddress(location.address);
    setShowRideOptions(true);
  };

  const rideTypes = [
    { id: 'economy', name: 'Economy', description: 'Affordable rides', multiplier: 0.8, eta: '2-5 min' },
    { id: 'standard', name: 'Standard', description: 'Reliable rides', multiplier: 1.0, eta: '3-7 min' },
    { id: 'xl', name: 'XL', description: 'Extra space for groups', multiplier: 1.4, eta: '5-10 min' },
    { id: 'premium', name: 'Premium', description: 'Luxury vehicles', multiplier: 1.8, eta: '3-8 min' }
  ];

  const paymentMethods = [
    { id: 'card', name: 'Credit Card', icon: '💳', details: '•••• •••• •••• 1234' },
    { id: 'apple_pay', name: 'Apple Pay', icon: '🍎', details: 'iPhone' },
    { id: 'google_pay', name: 'Google Pay', icon: '🟢', details: 'Android' },
    { id: 'cash', name: 'Cash', icon: '💵', details: 'Pay driver directly' }
  ];

  if (!isAuthenticated) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}>
        <div style={{
          backgroundColor: 'white',
          borderRadius: '20px',
          padding: '40px',
          textAlign: 'center',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          maxWidth: '400px',
          width: '90%'
        }}>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b', marginBottom: '16px' }}>
            Welcome to RideFlow
          </h1>
          <p style={{ fontSize: '16px', color: '#64748b', marginBottom: '32px' }}>
            Your reliable ride-sharing companion
          </p>
          <button
            onClick={() => {
              setUserToken('test-rider-token');
              setIsAuthenticated(true);
            }}
            style={{
              width: '100%',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              padding: '16px',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Sign In as Test Rider
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f8fafc',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      position: 'relative'
    }}>
      {/* Header */}
      <div style={{
        backgroundColor: 'white',
        borderBottom: '1px solid #e2e8f0',
        padding: '16px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <button
          onClick={() => setShowMenu(!showMenu)}
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            padding: '8px',
            cursor: 'pointer',
            borderRadius: '8px'
          }}
        >
          <Menu size={24} color="#1e293b" />
        </button>

        <h1 style={{
          fontSize: '20px',
          fontWeight: '700',
          color: '#1e293b',
          margin: 0
        }}>
          RideFlow
        </h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: '#3b82f6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: '600'
          }}>
            {userProfile.name.charAt(0)}
          </div>
        </div>
      </div>

      {/* Side Menu */}
      {showMenu && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 200,
          animation: 'fadeIn 0.2s ease-out'
        }} onClick={() => setShowMenu(false)}>
          <div style={{
            width: '300px',
            height: '100%',
            backgroundColor: 'white',
            padding: '20px',
            animation: 'slideInLeft 0.3s ease-out'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b', margin: 0 }}>Menu</h2>
              <button
                onClick={() => setShowMenu(false)}
                style={{ backgroundColor: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                <X size={24} color="#64748b" />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{
                padding: '16px',
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  backgroundColor: '#3b82f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: '600',
                  fontSize: '18px'
                }}>
                  {userProfile.name.charAt(0)}
                </div>
                <div>
                  <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>{userProfile.name}</div>
                  <div style={{ fontSize: '14px', color: '#64748b' }}>⭐ {userProfile.rating} • {userProfile.completedRides} rides</div>
                </div>
              </div>

              {[
                { icon: User, label: 'Profile', action: () => showNotification('👤 Profile coming soon!') },
                { icon: Clock, label: 'Ride History', action: () => showNotification('📋 Ride History: ' + userProfile.completedRides + ' completed rides') },
                { icon: CreditCard, label: 'Payment Methods', action: () => showNotification('💳 Current: ' + paymentMethods.find(p => p.id === selectedPaymentMethod)?.name) },
                { icon: Settings, label: 'Settings', action: () => { setShowMenu(false); setShowSettings(true); } },
                { icon: Shield, label: 'Safety', action: () => showNotification('🛡️ Safety features are active') }
              ].map((item, index) => (
                <button
                  key={index}
                  onClick={item.action}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '16px',
                    backgroundColor: 'transparent',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '16px',
                    color: '#374151',
                    width: '100%',
                    textAlign: 'left'
                  }}
                >
                  <item.icon size={20} />
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div style={{ padding: '20px' }}>
        {/* Map Container */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          marginBottom: '20px',
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
        }}>
          <div style={{
            height: '300px',
            background: 'linear-gradient(45deg, #e2e8f0, #cbd5e1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative'
          }}>
            <div style={{
              textAlign: 'center',
              color: '#64748b'
            }}>
              <MapPin size={48} style={{ marginBottom: '12px' }} />
              <div style={{ fontSize: '18px', fontWeight: '600' }}>Interactive Map</div>
              <div style={{ fontSize: '14px' }}>Pickup: {pickupAddress}</div>
              {destinationAddress && (
                <div style={{ fontSize: '14px' }}>Destination: {destinationAddress}</div>
              )}
            </div>

            {/* Driver marker if matched */}
            {assignedDriver && (
              <div style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                backgroundColor: '#10b981',
                color: 'white',
                padding: '8px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '600'
              }}>
                🚗 {assignedDriver.name} nearby
              </div>
            )}
          </div>
        </div>

        {/* Location Input */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '20px',
          marginBottom: '20px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Pickup Location */}
            <div style={{ position: 'relative' }}>
              <div style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: '#10b981'
              }} />
              <input
                type="text"
                placeholder="Pickup location"
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                style={{
                  width: '100%',
                  padding: '16px 16px 16px 40px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  fontSize: '16px',
                  backgroundColor: '#f8fafc'
                }}
              />
            </div>

            {/* Destination */}
            <div style={{ position: 'relative' }}>
              <div style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: '#ef4444'
              }} />
              <input
                type="text"
                placeholder="Where to?"
                value={destinationAddress}
                onChange={(e) => setDestinationAddress(e.target.value)}
                style={{
                  width: '100%',
                  padding: '16px 16px 16px 40px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  fontSize: '16px'
                }}
              />
            </div>
          </div>

          {/* Saved Locations */}
          <div style={{ marginTop: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b', marginBottom: '12px' }}>
              Saved Places
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {savedLocations.map((location) => (
                <button
                  key={location.id}
                  onClick={() => setQuickDestination(location)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    width: '100%'
                  }}
                >
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: location.type === 'home' ? '#10b981' : location.type === 'work' ? '#3b82f6' : '#f59e0b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {location.type === 'home' ? <Home size={16} color="white" /> :
                     location.type === 'work' ? <Briefcase size={16} color="white" /> :
                     <Navigation size={16} color="white" />}
                  </div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>{location.name}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>{location.address}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Ride Options */}
        {(showRideOptions || rideStatus !== 'idle') && (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '20px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', marginBottom: '16px' }}>
              Choose your ride
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
              {rideTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setRideType(type.id)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '16px',
                    border: `2px solid ${rideType === type.id ? '#3b82f6' : '#e2e8f0'}`,
                    borderRadius: '12px',
                    backgroundColor: rideType === type.id ? '#eff6ff' : 'white',
                    cursor: 'pointer',
                    width: '100%',
                    textAlign: 'left'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>{type.name}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>{type.description} • {type.eta}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>
                      ${pickupLocation && destination ? (calculateFare(pickupLocation, destination, type.id)).toFixed(2) : '--'}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Payment Method Selection */}
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '12px' }}>
                Payment Method
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {paymentMethods.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => setSelectedPaymentMethod(method.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px',
                      border: `1px solid ${selectedPaymentMethod === method.id ? '#3b82f6' : '#e2e8f0'}`,
                      borderRadius: '8px',
                      backgroundColor: selectedPaymentMethod === method.id ? '#eff6ff' : 'white',
                      cursor: 'pointer',
                      width: '100%',
                      textAlign: 'left'
                    }}
                  >
                    <span style={{ fontSize: '20px' }}>{method.icon}</span>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>{method.name}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{method.details}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Request Ride Button */}
            {rideStatus === 'idle' && (
              <button
                onClick={requestRide}
                disabled={!pickupLocation || !destination}
                style={{
                  width: '100%',
                  backgroundColor: !pickupLocation || !destination ? '#9ca3af' : '#3b82f6',
                  color: 'white',
                  border: 'none',
                  padding: '16px',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: !pickupLocation || !destination ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <Navigation size={20} />
                Request {rideTypes.find(t => t.id === rideType)?.name} Ride
              </button>
            )}

            {/* Cancel Ride Button */}
            {(rideStatus === 'requesting' || rideStatus === 'matched') && (
              <button
                onClick={cancelRide}
                disabled={false} // Enabled by default
                style={{
                  width: '100%',
                  backgroundColor: '#ef4444',
                  color: 'white',
                  border: 'none',
                  padding: '16px',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Cancel Ride
              </button>
            )}
          </div>
        )}

        {/* Ride Status */}
        {rideStatus !== 'idle' && (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '20px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
          }}>
            {rideStatus === 'requesting' && (
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  backgroundColor: '#3b82f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                  animation: 'pulse 2s infinite'
                }}>
                  <Search size={24} color="white" />
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '8px' }}>
                  Finding your driver...
                </h3>
                <p style={{ fontSize: '14px', color: '#64748b' }}>
                  We're connecting you with a nearby driver
                </p>
              </div>
            )}

            {assignedDriver && rideStatus === 'matched' && (
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '16px' }}>
                  Driver Found!
                </h3>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '16px',
                  backgroundColor: '#f8fafc',
                  borderRadius: '12px',
                  marginBottom: '16px'
                }}>
                  <div style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    backgroundColor: '#3b82f6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: '600',
                    fontSize: '20px'
                  }}>
                    {assignedDriver.name.charAt(0)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>{assignedDriver.name}</div>
                    <div style={{ fontSize: '14px', color: '#64748b' }}>
                      ⭐ {assignedDriver.rating} • {assignedDriver.vehicleType}
                    </div>
                    <div style={{ fontSize: '14px', color: '#64748b' }}>
                      {assignedDriver.licensePlate}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#3b82f6' }}>
                      {assignedDriver.estimatedArrival} min
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>ETA</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    style={{
                      flex: 1,
                      backgroundColor: '#10b981',
                      color: 'white',
                      border: 'none',
                      padding: '12px',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    <MessageCircle size={16} />
                    Message
                  </button>
                  <button
                    style={{
                      flex: 1,
                      backgroundColor: '#3b82f6',
                      color: 'white',
                      border: 'none',
                      padding: '12px',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    <Phone size={16} />
                    Call
                  </button>
                </div>
              </div>
            )}

            {rideStatus === 'pickup' && (
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  backgroundColor: '#10b981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px'
                }}>
                  <MapPin size={24} color="white" />
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '8px' }}>
                  Driver has arrived!
                </h3>
                <p style={{ fontSize: '14px', color: '#64748b' }}>
                  Look for {assignedDriver?.vehicleType} - {assignedDriver?.licensePlate}
                </p>
              </div>
            )}

            {rideStatus === 'inRide' && (
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  backgroundColor: '#f59e0b',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px'
                }}>
                  <Navigation size={24} color="white" />
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '8px' }}>
                  On your way!
                </h3>
                <p style={{ fontSize: '14px', color: '#64748b' }}>
                  Enjoy your ride to {destinationAddress}
                </p>
              </div>
            )}

            {rideStatus === 'completed' && (
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  backgroundColor: '#10b981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px'
                }}>
                  <Star size={24} color="white" />
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '16px' }}>
                  Trip Completed!
                </h3>

                {/* Rate Driver */}
                <div style={{ marginBottom: '20px' }}>
                  <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '12px' }}>
                    How was your ride with {assignedDriver?.name}?
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        style={{
                          backgroundColor: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '4px'
                        }}
                      >
                        <Star size={24} color="#fbbf24" fill="#fbbf24" />
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setRideStatus('idle');
                    setCurrentRide(null);
                    setAssignedDriver(null);
                    setDestination(null);
                    setDestinationAddress('');
                    setShowRideOptions(false);
                    showNotification('✅ Thank you for your feedback!');
                  }}
                  style={{
                    width: '100%',
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    padding: '12px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Book Another Ride
                </button>
              </div>
            )}
          </div>
        )}

        {/* Quick Actions */}
        {rideStatus === 'idle' && !showRideOptions && (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '20px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '16px' }}>
              Quick Actions
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <button
                onClick={() => setQuickDestination(savedLocations[2])} // XNA Airport
                style={{
                  padding: '16px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  textAlign: 'center'
                }}
              >
                <Navigation size={24} color="#3b82f6" style={{ margin: '0 auto 8px' }} />
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>XNA Airport</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>~25 min • $35-45</div>
              </button>

              <button
                onClick={() => setQuickDestination(savedLocations[1])} // Work
                style={{
                  padding: '16px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  textAlign: 'center'
                }}
              >
                <Briefcase size={24} color="#10b981" style={{ margin: '0 auto 8px' }} />
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Work</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>~8 min • $12-18</div>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 300,
          animation: 'fadeIn 0.2s ease-out'
        }} onClick={() => setShowSettings(false)}>
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '90%',
            maxWidth: '400px',
            maxHeight: '90vh',
            backgroundColor: 'white',
            borderRadius: '20px',
            padding: '0',
            overflow: 'hidden',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            animation: 'slideUp 0.3s ease-out'
          }} onClick={(e) => e.stopPropagation()}>
            
            {/* Settings Header */}
            <div style={{
              padding: '20px',
              borderBottom: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b', margin: 0 }}>
                Settings
              </h2>
              <button
                onClick={() => setShowSettings(false)}
                style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '8px',
                  borderRadius: '8px'
                }}
              >
                <X size={24} color="#64748b" />
              </button>
            </div>

            {/* Settings Content */}
            <div style={{
              padding: '20px',
              maxHeight: '60vh',
              overflowY: 'auto'
            }}>
              
              {/* Push Notifications */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                marginBottom: '12px',
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                cursor: 'pointer'
              }} onClick={async () => {
                const newValue = !appSettings.pushNotifications;
                setAppSettings(prev => ({ ...prev, pushNotifications: newValue }));
                
                // Sync with main settings
                try {
                  await fetch('/api/settings/update-all', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${userToken}`
                    },
                    body: JSON.stringify({
                      riderAppSettings: { enablePushNotifications: newValue }
                    })
                  });
                } catch (error) {
                  console.log('Settings sync error:', error);
                }
                
                showNotification(newValue ? '🔔 Push notifications enabled' : '🔕 Push notifications disabled');
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Bell size={20} color="#3b82f6" />
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>Push Notifications</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Get ride updates and offers</div>
                  </div>
                </div>
                <div style={{
                  width: '44px',
                  height: '24px',
                  backgroundColor: appSettings.pushNotifications ? '#10b981' : '#d1d5db',
                  borderRadius: '12px',
                  position: 'relative',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}>
                  <div style={{
                    width: '20px',
                    height: '20px',
                    backgroundColor: 'white',
                    borderRadius: '50%',
                    position: 'absolute',
                    top: '2px',
                    left: appSettings.pushNotifications ? '22px' : '2px',
                    transition: 'all 0.2s ease',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                  }} />
                </div>
              </div>

              {/* Dark Mode */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                marginBottom: '12px',
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                cursor: 'pointer'
              }} onClick={async () => {
                const newValue = !appSettings.darkMode;
                setAppSettings(prev => ({ ...prev, darkMode: newValue }));
                
                // Sync with main settings
                try {
                  await fetch('/api/settings/update-all', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${userToken}`
                    },
                    body: JSON.stringify({
                      riderAppSettings: { darkMode: newValue }
                    })
                  });
                } catch (error) {
                  console.log('Settings sync error:', error);
                }
                
                showNotification(newValue ? '🌙 Dark mode enabled' : '☀️ Light mode enabled');
                // Apply dark mode to body
                document.body.style.backgroundColor = newValue ? '#1e293b' : '#f8fafc';
                document.body.style.color = newValue ? '#f8fafc' : '#1e293b';
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {appSettings.darkMode ? <Moon size={20} color="#3b82f6" /> : <Sun size={20} color="#3b82f6" />}
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>Dark Mode</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Switch to dark theme</div>
                  </div>
                </div>
                <div style={{
                  width: '44px',
                  height: '24px',
                  backgroundColor: appSettings.darkMode ? '#10b981' : '#d1d5db',
                  borderRadius: '12px',
                  position: 'relative',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}>
                  <div style={{
                    width: '20px',
                    height: '20px',
                    backgroundColor: 'white',
                    borderRadius: '50%',
                    position: 'absolute',
                    top: '2px',
                    left: appSettings.darkMode ? '22px' : '2px',
                    transition: 'all 0.2s ease',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                  }} />
                </div>
              </div>

              {/* Privacy Settings */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                marginBottom: '12px',
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                cursor: 'pointer'
              }} onClick={() => {
                // Navigate to main settings page privacy tab
                window.open('/settings#privacy', '_blank');
                showNotification('🔒 Opening Privacy Settings...');
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Shield size={20} color="#3b82f6" />
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>Privacy Settings</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Control your data and privacy</div>
                  </div>
                </div>
                <ChevronDown size={20} color="#64748b" />
              </div>

              {/* Location Services */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                marginBottom: '12px',
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                cursor: 'pointer'
              }} onClick={async () => {
                const newValue = !appSettings.locationServices;
                setAppSettings(prev => ({ ...prev, locationServices: newValue }));
                
                // Sync with main settings
                try {
                  await fetch('/api/settings/update-all', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${userToken}`
                    },
                    body: JSON.stringify({
                      riderAppSettings: { enableLocationSharing: newValue }
                    })
                  });
                } catch (error) {
                  console.log('Settings sync error:', error);
                }
                
                showNotification(newValue ? '📍 Location services enabled' : '📍 Location services disabled');
                if (!newValue) {
                  showNotification('⚠️ Some features may be limited without location access', 'error');
                }
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <MapPin size={20} color="#3b82f6" />
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>Location Services</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Allow app to access your location</div>
                  </div>
                </div>
                <div style={{
                  width: '44px',
                  height: '24px',
                  backgroundColor: appSettings.locationServices ? '#10b981' : '#d1d5db',
                  borderRadius: '12px',
                  position: 'relative',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}>
                  <div style={{
                    width: '20px',
                    height: '20px',
                    backgroundColor: 'white',
                    borderRadius: '50%',
                    position: 'absolute',
                    top: '2px',
                    left: appSettings.locationServices ? '22px' : '2px',
                    transition: 'all 0.2s ease',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                  }} />
                </div>
              </div>

              {/* App Preferences */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                marginBottom: '12px',
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                cursor: 'pointer'
              }} onClick={() => {
                // Navigate to main settings page rider-app tab
                window.open('/settings#rider-app', '_blank');
                showNotification('⚙️ Opening App Preferences...');
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Settings size={20} color="#3b82f6" />
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>App Preferences</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Customize your app experience</div>
                  </div>
                </div>
                <ChevronDown size={20} color="#64748b" />
              </div>

              {/* Voice Instructions Toggle */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                marginBottom: '12px',
                backgroundColor: '#f1f5f9',
                borderRadius: '12px',
                marginLeft: '20px',
                cursor: 'pointer'
              }} onClick={() => {
                const newValue = !appSettings.voiceInstructions;
                setAppSettings(prev => ({ ...prev, voiceInstructions: newValue }));
                showNotification(newValue ? '🔊 Voice instructions enabled' : '🔇 Voice instructions disabled');
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '16px' }}>🔊</span>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Voice Instructions</div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>Hear turn-by-turn directions</div>
                  </div>
                </div>
                <div style={{
                  width: '40px',
                  height: '22px',
                  backgroundColor: appSettings.voiceInstructions ? '#10b981' : '#d1d5db',
                  borderRadius: '11px',
                  position: 'relative',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}>
                  <div style={{
                    width: '18px',
                    height: '18px',
                    backgroundColor: 'white',
                    borderRadius: '50%',
                    position: 'absolute',
                    top: '2px',
                    left: appSettings.voiceInstructions ? '20px' : '2px',
                    transition: 'all 0.2s ease',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                  }} />
                </div>
              </div>

              {/* Haptic Feedback Toggle */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                marginBottom: '12px',
                backgroundColor: '#f1f5f9',
                borderRadius: '12px',
                marginLeft: '20px',
                cursor: 'pointer'
              }} onClick={() => {
                const newValue = !appSettings.hapticFeedback;
                setAppSettings(prev => ({ ...prev, hapticFeedback: newValue }));
                showNotification(newValue ? '📳 Haptic feedback enabled' : '📳 Haptic feedback disabled');
                // Trigger haptic feedback if enabled
                if (newValue && navigator.vibrate) {
                  navigator.vibrate(50);
                }
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '16px' }}>📳</span>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Haptic Feedback</div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>Feel vibrations for notifications</div>
                  </div>
                </div>
                <div style={{
                  width: '40px',
                  height: '22px',
                  backgroundColor: appSettings.hapticFeedback ? '#10b981' : '#d1d5db',
                  borderRadius: '11px',
                  position: 'relative',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}>
                  <div style={{
                    width: '18px',
                    height: '18px',
                    backgroundColor: 'white',
                    borderRadius: '50%',
                    position: 'absolute',
                    top: '2px',
                    left: appSettings.hapticFeedback ? '20px' : '2px',
                    transition: 'all 0.2s ease',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                  }} />
                </div>
              </div>

              {/* Emergency Features */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                marginBottom: '12px',
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                cursor: 'pointer'
              }} onClick={() => {
                const newValue = !appSettings.emergencyFeatures;
                setAppSettings(prev => ({ ...prev, emergencyFeatures: newValue }));
                showNotification(newValue ? '🚨 Emergency features enabled' : '🚨 Emergency features disabled');
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <AlertTriangle size={20} color="#ef4444" />
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>Emergency Features</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Safety check-ins and emergency contacts</div>
                  </div>
                </div>
                <div style={{
                  width: '44px',
                  height: '24px',
                  backgroundColor: appSettings.emergencyFeatures ? '#10b981' : '#d1d5db',
                  borderRadius: '12px',
                  position: 'relative',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}>
                  <div style={{
                    width: '20px',
                    height: '20px',
                    backgroundColor: 'white',
                    borderRadius: '50%',
                    position: 'absolute',
                    top: '2px',
                    left: appSettings.emergencyFeatures ? '22px' : '2px',
                    transition: 'all 0.2s ease',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                  }} />
                </div>
              </div>

              {/* Additional Settings */}
              <div style={{
                borderTop: '1px solid #e2e8f0',
                paddingTop: '16px',
                marginTop: '20px'
              }}>
                <button
                  onClick={() => {
                    showNotification('📊 Usage: ' + userProfile.completedRides + ' rides, $247 spent this month');
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '16px',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    marginBottom: '12px',
                    fontSize: '16px',
                    color: '#374151',
                    textAlign: 'left'
                  }}
                >
                  <span style={{ fontSize: '20px' }}>📊</span>
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>Usage Statistics</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>View your ride patterns and spending</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    showNotification('💳 Payment: ' + paymentMethods.find(p => p.id === selectedPaymentMethod)?.name + ' • Auto-pay: ON');
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '16px',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    marginBottom: '12px',
                    fontSize: '16px',
                    color: '#374151',
                    textAlign: 'left'
                  }}
                >
                  <CreditCard size={20} color="#3b82f6" />
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>Payment Settings</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Manage payment methods and billing</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    showNotification('🔒 Privacy: Location sharing enabled, Data collection limited, Ride history saved');
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '16px',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    marginBottom: '20px',
                    fontSize: '16px',
                    color: '#374151',
                    textAlign: 'left'
                  }}
                >
                  <User size={20} color="#3b82f6" />
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>Privacy & Data</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Control what data we collect</div>
                  </div>
                </button>

                {/* Sign Out Button */}
                <button
                  onClick={async () => {
                    if (confirm('Are you sure you want to sign out?')) {
                      try {
                        // Clear settings from backend
                        await fetch('/api/settings/clear-user', {
                          method: 'POST',
                          headers: {
                            'Authorization': `Bearer ${userToken}`
                          }
                        });
                      } catch (error) {
                        console.log('Sign out cleanup error:', error);
                      }
                      
                      setIsAuthenticated(false);
                      setUserToken('');
                      setShowSettings(false);
                      showNotification('👋 Successfully signed out');
                      // Reset all states
                      setRideStatus('idle');
                      setCurrentRide(null);
                      setAssignedDriver(null);
                      setDestination(null);
                      setDestinationAddress('');
                      setShowRideOptions(false);
                      
                      // Clear localStorage
                      localStorage.clear();
                    }
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '16px',
                    backgroundColor: '#fef2f2',
                    border: '1px solid #fecaca',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    fontSize: '16px',
                    color: '#dc2626',
                    textAlign: 'left'
                  }}
                >
                  <span style={{ fontSize: '20px' }}>🚪</span>
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#dc2626' }}>Sign Out</div>
                    <div style={{ fontSize: '12px', color: '#ef4444' }}>Log out of your account</div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }

          @keyframes slideInLeft {
            from { transform: translateX(-100%); }
            to { transform: translateX(0); }
          }

          @keyframes slideDown {
            from { opacity: 0; transform: translate(-50%, -100%); }
            to { opacity: 1; transform: translate(-50%, 0); }
          }

          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }

          @keyframes slideUp {
            from { opacity: 0; transform: translate(-50%, -30%) scale(0.9); }
            to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          }
        `}
      </style>
    </div>
  );
};

export default RiderApp;