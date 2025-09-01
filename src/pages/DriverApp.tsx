import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Navigation, 
  DollarSign, 
  Star, 
  Clock, 
  Phone, 
  MessageCircle, 
  Car, 
  Battery,
  Settings,
  User,
  CreditCard,
  BarChart3,
  Award,
  Shield,
  Power,
  Map,
  Target,
  Zap,
  TrendingUp,
  Calendar,
  ChevronRight,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Smartphone,
  CheckCircle,
  AlertTriangle,
  Bell,
  Menu,
  Home,
  History,
  HelpCircle,
  Share2,
  UserCheck,
  FileText,
  Wallet,
  Signal,
  Fuel,
  MapIcon,
  RotateCcw,
  PlayCircle,
  PauseCircle
} from 'lucide-react';

interface RideRequest {
  id: string;
  passengerName: string;
  rating: number;
  pickup: string;
  destination: string;
  distance: string;
  estimatedFare: number;
  estimatedTime: string;
  surge: number;
  timestamp: Date;
}

interface ActiveRide {
  id: string;
  passengerName: string;
  rating: number;
  phone: string;
  pickup: string;
  destination: string;
  estimatedFare: number;
  status: 'pickup' | 'enroute' | 'arrived';
  startTime: Date;
  distance: string;
  notes?: string;
}

export default function DriverApp() {
  // Check if this is the development route
  const isDevelopmentMode = window.location.pathname === '/driver/dev';

  const [currentView, setCurrentView] = useState<'auth' | 'dashboard' | 'ride' | 'earnings' | 'profile' | 'history'>(
    isDevelopmentMode ? 'dashboard' : 'auth'
  );
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [isAuthenticated, setIsAuthenticated] = useState(isDevelopmentMode);
  const [isOnline, setIsOnline] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Driver status
  const [driverStatus, setDriverStatus] = useState<'offline' | 'online' | 'busy' | 'break'>('offline');
  const [currentLocation, setCurrentLocation] = useState({ lat: 36.3729, lng: -94.2088 });
  const [batteryLevel, setBatteryLevel] = useState(85);

  // Ride management
  const [activeRide, setActiveRide] = useState<ActiveRide | null>(null);
  const [rideRequests, setRideRequests] = useState<RideRequest[]>([]);
  const [rideHistory, setRideHistory] = useState([]);

  // Auth form data
  const [authData, setAuthData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phone: '',
    licenseNumber: '',
    vehicleMake: '',
    vehicleModel: '',
    vehicleYear: '',
    licensePlate: '',
    agreeToTerms: false,
    agreeToBackground: false
  });

  // Driver stats
  const [driverStats, setDriverStats] = useState({
    todayEarnings: 89.50,
    weekEarnings: 445.25,
    monthEarnings: 1789.00,
    todayTrips: 7,
    weekTrips: 34,
    rating: 4.92,
    acceptanceRate: 87,
    onlineTime: '6h 23m',
    totalTrips: 1247
  });

  const [errors, setErrors] = useState<{[key: string]: string}>({});

  // Initialize mock data
  useEffect(() => {
    if (isAuthenticated) {
      // Simulate receiving ride requests
      const mockRequests: RideRequest[] = [
        {
          id: 'req_1',
          passengerName: 'Sarah M.',
          rating: 4.8,
          pickup: 'Walmart Supercenter, Bentonville',
          destination: 'Crystal Bridges Museum',
          distance: '2.3 mi',
          estimatedFare: 12.50,
          estimatedTime: '8 min',
          surge: 1.0,
          timestamp: new Date()
        }
      ];

      if (driverStatus === 'online') {
        setRideRequests(mockRequests);
      }
    }
  }, [isAuthenticated, driverStatus]);

  // Location tracking
  useEffect(() => {
    if (isOnline && navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => console.log('Location error:', error),
        { enableHighAccuracy: true, maximumAge: 30000, timeout: 27000 }
      );

      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [isOnline]);

  const showNotification = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : type === 'warning' ? '#f59e0b' : '#3b82f6'};
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 14px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      z-index: 10000;
      animation: slideDown 0.3s ease-out;
      max-width: 90%;
      text-align: center;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
    }, 4000);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: authData.email,
          password: authData.password
        })
      });

      const data = await response.json();

      if (response.ok && data.user.userType === 'driver') {
        localStorage.setItem('rideflow_driver_auth', JSON.stringify({ 
          token: data.token, 
          userId: data.user.id 
        }));

        setIsAuthenticated(true);
        setCurrentView('dashboard');
        showNotification('✅ Welcome back! Ready to drive.', 'success');
      } else {
        setErrors({ general: data.error || 'Invalid credentials' });
      }
    } catch (error) {
      setErrors({ general: 'Network error. Please try again.' });
    }

    setIsLoading(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: authData.email,
          password: authData.password,
          firstName: authData.firstName,
          lastName: authData.lastName,
          phone: authData.phone,
          userType: 'driver'
        })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('rideflow_driver_auth', JSON.stringify({ 
          token: data.token, 
          userId: data.user.id 
        }));

        setIsAuthenticated(true);
        setCurrentView('profile');
        showNotification('🎉 Driver account created! Complete your profile.', 'success');
      } else {
        setErrors({ general: data.error || 'Registration failed' });
      }
    } catch (error) {
      setErrors({ general: 'Network error. Please try again.' });
    }

    setIsLoading(false);
  };

  const toggleDriverStatus = () => {
    const newStatus = driverStatus === 'offline' ? 'online' : 'offline';
    setDriverStatus(newStatus);
    setIsOnline(newStatus === 'online');

    if (newStatus === 'online') {
      showNotification('🟢 You are now online and available for rides!', 'success');
    } else {
      showNotification('⚫ You are now offline', 'info');
      setRideRequests([]);
    }
  };

  const acceptRideRequest = (request: RideRequest) => {
    const ride: ActiveRide = {
      id: request.id,
      passengerName: request.passengerName,
      rating: request.rating,
      phone: '+1 (555) 123-4567',
      pickup: request.pickup,
      destination: request.destination,
      estimatedFare: request.estimatedFare,
      status: 'pickup',
      startTime: new Date(),
      distance: request.distance,
      notes: 'Passenger waiting at main entrance'
    };

    setActiveRide(ride);
    setRideRequests([]);
    setCurrentView('ride');
    setDriverStatus('busy');
    showNotification('🚗 Ride accepted! Navigate to pickup location.', 'success');
  };

  const updateRideStatus = (newStatus: 'pickup' | 'enroute' | 'arrived') => {
    if (activeRide) {
      setActiveRide({ ...activeRide, status: newStatus });

      const messages = {
        pickup: '📍 Heading to pickup location',
        enroute: '🚗 Passenger picked up, en route to destination',
        arrived: '✅ Ride completed successfully!'
      };

      showNotification(messages[newStatus], 'success');

      if (newStatus === 'arrived') {
        completeRide();
      }
    }
  };

  const completeRide = () => {
    if (activeRide) {
      // Update stats
      setDriverStats(prev => ({
        ...prev,
        todayEarnings: prev.todayEarnings + activeRide.estimatedFare,
        todayTrips: prev.todayTrips + 1,
        totalTrips: prev.totalTrips + 1
      }));

      // Add to history
      setRideHistory(prev => [activeRide, ...prev]);

      setActiveRide(null);
      setCurrentView('dashboard');
      setDriverStatus('online');
      showNotification(`💰 +$${activeRide.estimatedFare.toFixed(2)} earned!`, 'success');
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('rideflow_driver_auth');
    setIsAuthenticated(false);
    setCurrentView('auth');
    setDriverStatus('offline');
    setIsOnline(false);
    setActiveRide(null);
    setRideRequests([]);
    showNotification('👋 Signed out successfully!', 'info');
  };

  // Authentication View
  if (!isAuthenticated) {
    return (
      <div style={{
        maxWidth: '450px',
        margin: '0 auto',
        minHeight: '100vh',
        backgroundColor: '#f8fafc',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
          color: 'white',
          padding: '24px 20px',
          textAlign: 'center'
        }}>
          <h1 style={{ fontSize: '32px', fontWeight: '700', margin: '0 0 8px 0' }}>
            π
          </h1>
          <p style={{ fontSize: '18px', opacity: 0.9, margin: 0 }}>
            Driver Portal
          </p>
        </div>

        <div style={{ padding: '32px 24px' }}>
          {/* Toggle between Sign In and Sign Up */}
          <div style={{
            display: 'flex',
            backgroundColor: '#e5e7eb',
            borderRadius: '12px',
            padding: '4px',
            marginBottom: '32px'
          }}>
            <button
              onClick={() => setAuthMode('signin')}
              style={{
                flex: 1,
                padding: '12px',
                backgroundColor: authMode === 'signin' ? 'white' : 'transparent',
                color: authMode === 'signin' ? '#1f2937' : '#6b7280',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: authMode === 'signin' ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
              }}
            >
              Sign In
            </button>
            <button
              onClick={() => setAuthMode('signup')}
              style={{
                flex: 1,
                padding: '12px',
                backgroundColor: authMode === 'signup' ? 'white' : 'transparent',
                color: authMode === 'signup' ? '#1f2937' : '#6b7280',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: authMode === 'signup' ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
              }}
            >
              Apply to Drive
            </button>
          </div>

          {authMode === 'signin' ? (
            <form onSubmit={handleSignIn}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '8px'
                }}>
                  Email Address
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={20} style={{
                    position: 'absolute',
                    left: '16px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#9ca3af'
                  }} />
                  <input
                    type="email"
                    value={authData.email}
                    onChange={(e) => setAuthData({...authData, email: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '16px 16px 16px 48px',
                      border: `2px solid ${errors.email ? '#ef4444' : '#e5e7eb'}`,
                      borderRadius: '12px',
                      fontSize: '16px',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '8px'
                }}>
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={20} style={{
                    position: 'absolute',
                    left: '16px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#9ca3af'
                  }} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={authData.password}
                    onChange={(e) => setAuthData({...authData, password: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '16px 48px 16px 48px',
                      border: `2px solid ${errors.password ? '#ef4444' : '#e5e7eb'}`,
                      borderRadius: '12px',
                      fontSize: '16px',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '16px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: '#9ca3af',
                      cursor: 'pointer'
                    }}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {errors.general && (
                <div style={{
                  backgroundColor: '#fef2f2',
                  border: '2px solid #fecaca',
                  borderRadius: '8px',
                  padding: '12px',
                  marginBottom: '20px'
                }}>
                  <p style={{ color: '#dc2626', fontSize: '14px', margin: 0 }}>
                    {errors.general}
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                style={{
                  width: '100%',
                  background: isLoading ? '#d1d5db' : 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '16px',
                  fontSize: '16px',
                  fontWeight: '700',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                {isLoading ? (
                  <>
                    <div style={{
                      width: '20px',
                      height: '20px',
                      border: '2px solid #ffffff40',
                      borderTop: '2px solid white',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite'
                    }} />
                    Signing In...
                  </>
                ) : (
                  <>
                    <Car size={20} />
                    Sign In to Drive
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignUp}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
                marginBottom: '20px'
              }}>
                <input
                  type="text"
                  placeholder="First Name"
                  value={authData.firstName}
                  onChange={(e) => setAuthData({...authData, firstName: e.target.value})}
                  style={{
                    padding: '16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    fontSize: '16px',
                    outline: 'none'
                  }}
                />
                <input
                  type="text"
                  placeholder="Last Name"
                  value={authData.lastName}
                  onChange={(e) => setAuthData({...authData, lastName: e.target.value})}
                  style={{
                    padding: '16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    fontSize: '16px',
                    outline: 'none'
                  }}
                />
              </div>

              <input
                type="email"
                placeholder="Email Address"
                value={authData.email}
                onChange={(e) => setAuthData({...authData, email: e.target.value})}
                style={{
                  width: '100%',
                  padding: '16px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  fontSize: '16px',
                  outline: 'none',
                  marginBottom: '20px'
                }}
              />

              <input
                type="tel"
                placeholder="Phone Number"
                value={authData.phone}
                onChange={(e) => setAuthData({...authData, phone: e.target.value})}
                style={{
                  width: '100%',
                  padding: '16px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  fontSize: '16px',
                  outline: 'none',
                  marginBottom: '20px'
                }}
              />

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
                marginBottom: '20px'
              }}>
                <input
                  type="password"
                  placeholder="Password"
                  value={authData.password}
                  onChange={(e) => setAuthData({...authData, password: e.target.value})}
                  style={{
                    padding: '16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    fontSize: '16px',
                    outline: 'none'
                  }}
                />
                <input
                  type="password"
                  placeholder="Confirm Password"
                  value={authData.confirmPassword}
                  onChange={(e) => setAuthData({...authData, confirmPassword: e.target.value})}
                  style={{
                    padding: '16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    fontSize: '16px',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  cursor: 'pointer'
                }}>
                  <input
                    type="checkbox"
                    checked={authData.agreeToTerms}
                    onChange={(e) => setAuthData({...authData, agreeToTerms: e.target.checked})}
                    style={{ width: '20px', height: '20px', accentColor: '#3b82f6' }}
                  />
                  <span style={{ fontSize: '14px', color: '#374151' }}>
                    I agree to Terms of Service and consent to background check
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                style={{
                  width: '100%',
                  background: isLoading ? '#d1d5db' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '16px',
                  fontSize: '16px',
                  fontWeight: '700',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                {isLoading ? 'Creating Account...' : '🚗 Apply to Drive'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Active Ride View
  if (currentView === 'ride' && activeRide) {
    return (
      <div style={{
        maxWidth: '450px',
        margin: '0 auto',
        minHeight: '100vh',
        backgroundColor: '#f8fafc',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          color: 'white',
          padding: '20px',
          position: 'relative'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '16px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: '700', margin: '0 0 4px 0' }}>
              π Active Ride
            </h1>
            <p style={{ fontSize: '14px', opacity: 0.9, margin: 0 }}>
              {activeRide.status === 'pickup' ? '📍 Heading to Pickup' : 
               activeRide.status === 'enroute' ? '🚗 En Route to Destination' : 
               '✅ Arrived at Destination'}
            </p>
          </div>

          <div style={{
            backgroundColor: 'rgba(255,255,255,0.1)',
            borderRadius: '12px',
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ fontSize: '18px', fontWeight: '700' }}>
                ${activeRide.estimatedFare.toFixed(2)}
              </div>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>
                Estimated Fare
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '16px', fontWeight: '600' }}>
                {activeRide.distance}
              </div>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>
                Distance
              </div>
            </div>
          </div>
        </div>

        {/* Passenger Info */}
        <div style={{
          backgroundColor: 'white',
          margin: '20px',
          borderRadius: '16px',
          padding: '20px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                backgroundColor: '#e5e7eb',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <User size={24} color="#6b7280" />
              </div>
              <div>
                <div style={{ fontSize: '18px', fontWeight: '700', color: '#1f2937' }}>
                  {activeRide.passengerName}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Star size={14} fill="#fbbf24" color="#fbbf24" />
                  <span style={{ fontSize: '14px', color: '#6b7280' }}>
                    {activeRide.rating}
                  </span>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button style={{
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '8px',
                cursor: 'pointer'
              }}>
                <Phone size={20} />
              </button>
              <button style={{
                backgroundColor: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '8px',
                cursor: 'pointer'
              }}>
                <MessageCircle size={20} />
              </button>
            </div>
          </div>

          {/* Trip Details */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
              marginBottom: '12px'
            }}>
              <div style={{
                width: '12px',
                height: '12px',
                backgroundColor: '#10b981',
                borderRadius: '50%',
                marginTop: '4px'
              }} />
              <div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
                  Pickup
                </div>
                <div style={{ fontSize: '14px', color: '#6b7280' }}>
                  {activeRide.pickup}
                </div>
              </div>
            </div>
            <div style={{
              width: '2px',
              height: '20px',
              backgroundColor: '#e5e7eb',
              marginLeft: '5px',
              marginBottom: '12px'
            }} />
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px'
            }}>
              <div style={{
                width: '12px',
                height: '12px',
                backgroundColor: '#ef4444',
                borderRadius: '50%',
                marginTop: '4px'
              }} />
              <div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
                  Destination
                </div>
                <div style={{ fontSize: '14px', color: '#6b7280' }}>
                  {activeRide.destination}
                </div>
              </div>
            </div>
          </div>

          {activeRide.notes && (
            <div style={{
              backgroundColor: '#eff6ff',
              border: '2px solid #bfdbfe',
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '20px'
            }}>
              <div style={{ fontSize: '12px', fontWeight: '600', color: '#1e40af', marginBottom: '4px' }}>
                📝 PASSENGER NOTE:
              </div>
              <div style={{ fontSize: '14px', color: '#1e40af' }}>
                {activeRide.notes}
              </div>
            </div>
          )}

          {/* Action Button */}
          <button
            onClick={() => {
              if (activeRide.status === 'pickup') {
                updateRideStatus('enroute');
              } else if (activeRide.status === 'enroute') {
                updateRideStatus('arrived');
              }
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
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            {activeRide.status === 'pickup' ? (
              <>
                <PlayCircle size={20} />
                Arrived at Pickup
              </>
            ) : activeRide.status === 'enroute' ? (
              <>
                <CheckCircle size={20} />
                Complete Ride
              </>
            ) : (
              <>
                <CheckCircle size={20} />
                Ride Completed
              </>
            )}
          </button>
        </div>

        {/* Navigation Button */}
        <div style={{ padding: '0 20px 20px' }}>
          <button
            style={{
              width: '100%',
              backgroundColor: 'white',
              border: '2px solid #e5e7eb',
              borderRadius: '12px',
              padding: '16px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              color: '#1f2937'
            }}
          >
            <Navigation size={20} color="#3b82f6" />
            Open in Navigation App
          </button>
        </div>
      </div>
    );
  }

  // Earnings View
  if (currentView === 'earnings') {
    return (
      <div style={{
        maxWidth: '450px',
        margin: '0 auto',
        minHeight: '100vh',
        backgroundColor: '#f8fafc',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          color: 'white',
          padding: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: '700', margin: '0 0 4px 0' }}>
              💰 Earnings
            </h1>
            <p style={{ fontSize: '14px', opacity: 0.9, margin: 0 }}>
              Track your driver income
            </p>
          </div>
          <button
            onClick={() => setCurrentView('dashboard')}
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: '2px solid rgba(255,255,255,0.2)',
              color: 'white',
              borderRadius: '8px',
              padding: '8px',
              cursor: 'pointer'
            }}
          >
            <Home size={20} />
          </button>
        </div>

        <div style={{ padding: '20px' }}>
          {/* Earnings Summary */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '20px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>
              Earnings Summary
            </h3>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '16px'
            }}>
              <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#f0fdf4', borderRadius: '12px' }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#10b981' }}>
                  ${driverStats.todayEarnings.toFixed(2)}
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Today</div>
              </div>

              <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#eff6ff', borderRadius: '12px' }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#3b82f6' }}>
                  ${driverStats.weekEarnings.toFixed(2)}
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>This Week</div>
              </div>

              <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#fefbf0', borderRadius: '12px' }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#f59e0b' }}>
                  ${driverStats.monthEarnings.toFixed(2)}
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>This Month</div>
              </div>

              <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#fdf2f8', borderRadius: '12px' }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#ec4899' }}>
                  {driverStats.totalTrips}
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Total Trips</div>
              </div>
            </div>
          </div>

          {/* Performance Metrics */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '20px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>
              Performance
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{ fontSize: '14px', color: '#6b7280' }}>Driver Rating</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Star size={16} fill="#fbbf24" color="#fbbf24" />
                  <span style={{ fontSize: '16px', fontWeight: '600' }}>
                    {driverStats.rating}
                  </span>
                </div>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{ fontSize: '14px', color: '#6b7280' }}>Acceptance Rate</span>
                <span style={{ fontSize: '16px', fontWeight: '600', color: '#10b981' }}>
                  {driverStats.acceptanceRate}%
                </span>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{ fontSize: '14px', color: '#6b7280' }}>Online Time Today</span>
                <span style={{ fontSize: '16px', fontWeight: '600', color: '#3b82f6' }}>
                  {driverStats.onlineTime}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '12px'
          }}>
            <button
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: 'white',
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                padding: '20px',
                cursor: 'pointer',
                textAlign: 'center',
                boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
              }}
            >
              <Home size={24} color="#3b82f6" style={{ margin: '0 auto 8px' }} />
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
                Dashboard
              </div>
            </button>

            <button
              onClick={() => setCurrentView('history')}
              style={{
                backgroundColor: 'white',
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                padding: '20px',
                cursor: 'pointer',
                textAlign: 'center',
                boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
              }}
            >
              <History size={24} color="#8b5cf6" style={{ margin: '0 auto 8px' }} />
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
                Trip History
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Main Driver Dashboard
  return (
    <div style={{
      maxWidth: '450px',
      margin: '0 auto',
      minHeight: '100vh',
      backgroundColor: '#f8fafc',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        background: driverStatus === 'online' 
          ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
          : 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
        color: 'white',
        padding: '20px',
        position: 'relative'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px'
        }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: '700', margin: '0 0 4px 0' }}>
              π
            </h1>
            <p style={{ fontSize: '14px', opacity: 0.9, margin: 0 }}>
              {driverStatus === 'online' ? '🟢 Online & Ready to Drive' : 
               driverStatus === 'busy' ? '🔴 Busy with Ride' :
               driverStatus === 'break' ? '🟡 On Break' : '⚫ Offline'}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              backgroundColor: 'rgba(255,255,255,0.1)',
              borderRadius: '8px',
              padding: '8px 12px',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <Battery size={16} />
              {batteryLevel}%
            </div>
            <button
              onClick={() => setCurrentView('profile')}
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: '2px solid rgba(255,255,255,0.2)',
                color: 'white',
                borderRadius: '8px',
                padding: '8px',
                cursor: 'pointer'
              }}
            >
              <Settings size={20} />
            </button>
          </div>
        </div>

        {/* Status Toggle */}
        <button
          onClick={toggleDriverStatus}
          disabled={driverStatus === 'busy'}
          style={{
            width: '100%',
            background: driverStatus === 'busy' ? 'rgba(255,255,255,0.1)' : 
                        driverStatus === 'online' ? 'rgba(255,255,255,0.2)' : '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            padding: '16px',
            fontSize: '16px',
            fontWeight: '700',
            cursor: driverStatus === 'busy' ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            opacity: driverStatus === 'busy' ? 0.6 : 1
          }}
        >
          <Power size={20} />
          {driverStatus === 'busy' ? 'Busy with Ride' :
           driverStatus === 'online' ? 'Go Offline' : 'Go Online'}
        </button>
      </div>

      {/* Ride Requests */}
      {rideRequests.length > 0 && driverStatus === 'online' && (
        <div style={{ padding: '20px 20px 0' }}>
          {rideRequests.map((request) => (
            <div
              key={request.id}
              style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                padding: '20px',
                marginBottom: '16px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                border: '3px solid #10b981',
                animation: 'pulse 2s infinite'
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '16px'
              }}>
                <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1f2937', margin: 0 }}>
                  🚗 New Ride Request
                </h3>
                {request.surge > 1 && (
                  <div style={{
                    backgroundColor: '#fbbf24',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}>
                    {request.surge}x SURGE
                  </div>
                )}
              </div>

              <div style={{ marginBottom: '16px' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '8px'
                }}>
                  <User size={16} />
                  <span style={{ fontWeight: '600' }}>{request.passengerName}</span>
                  <Star size={14} fill="#fbbf24" color="#fbbf24" />
                  <span style={{ fontSize: '14px', color: '#6b7280' }}>{request.rating}</span>
                </div>

                <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>
                  📍 {request.pickup}
                </div>
                <div style={{ fontSize: '14px', color: '#6b7280' }}>
                  🎯 {request.destination}
                </div>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '20px',
                padding: '12px',
                backgroundColor: '#f8fafc',
                borderRadius: '8px'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#10b981' }}>
                    ${request.estimatedFare.toFixed(2)}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Estimated</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#3b82f6' }}>
                    {request.distance}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Distance</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#8b5cf6' }}>
                    {request.estimatedTime}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>ETA</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={() => setRideRequests([])}
                  style={{
                    flex: 1,
                    backgroundColor: '#f3f4f6',
                    color: '#6b7280',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '12px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Decline
                </button>
                <button
                  onClick={() => acceptRideRequest(request)}
                  style={{
                    flex: 2,
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '12px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  <CheckCircle size={16} />
                  Accept Ride
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Today's Summary */}
      <div style={{
        backgroundColor: 'white',
        margin: '20px',
        borderRadius: '16px',
        padding: '20px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px'
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1f2937', margin: 0 }}>
            Today's Summary
          </h3>
          <Calendar size={20} color="#3b82f6" />
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '16px'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#10b981' }}>
              ${driverStats.todayEarnings.toFixed(2)}
            </div>
            <div style={{ fontSize: '12px', color: '#6b7280' }}>Earned</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#3b82f6' }}>
              {driverStats.todayTrips}
            </div>
            <div style={{ fontSize: '12px', color: '#6b7280' }}>Trips</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#8b5cf6' }}>
              {driverStats.onlineTime}
            </div>
            <div style={{ fontSize: '12px', color: '#6b7280' }}>Online</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{
        padding: '0 20px 20px'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '12px',
          marginBottom: '20px'
        }}>
          <button
            onClick={() => setCurrentView('earnings')}
            style={{
              backgroundColor: 'white',
              border: '2px solid #e5e7eb',
              borderRadius: '12px',
              padding: '20px',
              cursor: 'pointer',
              textAlign: 'center',
              transition: 'all 0.2s',
              boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
            }}
          >
            <DollarSign size={24} color="#10b981" style={{ margin: '0 auto 8px' }} />
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
              Earnings
            </div>
          </button>

          <button
            onClick={() => setCurrentView('history')}
            style={{
              backgroundColor: 'white',
              border: '2px solid #e5e7eb',
              borderRadius: '12px',
              padding: '20px',
              cursor: 'pointer',
              textAlign: 'center',
              transition: 'all 0.2s',
              boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
            }}
          >
            <History size={24} color="#3b82f6" style={{ margin: '0 auto 8px' }} />
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
              Trip History
            </div>
          </button>

          <button
            style={{
              backgroundColor: 'white',
              border: '2px solid #e5e7eb',
              borderRadius: '12px',
              padding: '20px',
              cursor: 'pointer',
              textAlign: 'center',
              transition: 'all 0.2s',
              boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
            }}
          >
            <Target size={24} color="#f59e0b" style={{ margin: '0 auto 8px' }} />
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
              Airport Queue
            </div>
          </button>

          <button
            style={{
              backgroundColor: 'white',
              border: '2px solid #e5e7eb',
              borderRadius: '12px',
              padding: '20px',
              cursor: 'pointer',
              textAlign: 'center',
              transition: 'all 0.2s',
              boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
            }}
          >
            <Zap size={24} color="#ec4899" style={{ margin: '0 auto 8px' }} />
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
              Surge Map
            </div>
          </button>
        </div>

        {/* Settings and Sign Out */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '12px'
        }}>
          <button
            onClick={() => setCurrentView('profile')}
            style={{
              backgroundColor: 'white',
              border: '2px solid #e5e7eb',
              borderRadius: '12px',
              padding: '16px',
              cursor: 'pointer',
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#1f2937'
            }}
          >
            <User size={18} />
            Profile
          </button>

          <button
            onClick={handleSignOut}
            style={{
              backgroundColor: 'white',
              border: '2px solid #e5e7eb',
              borderRadius: '12px',
              padding: '16px',
              cursor: 'pointer',
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#ef4444'
            }}
          >
            <Power size={18} />
            Sign Out
          </button>
        </div>
      </div>

      {/* Location Status */}
      {driverStatus === 'online' && (
        <div style={{
          backgroundColor: '#eff6ff',
          margin: '20px 20px 0',
          borderRadius: '12px',
          padding: '16px',
          border: '2px solid #bfdbfe'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <Navigation size={16} color="#3b82f6" />
              <span style={{ fontSize: '14px', fontWeight: '600', color: '#1e40af' }}>
                Northwest Arkansas
              </span>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <Signal size={14} color="#10b981" />
              <span style={{ fontSize: '12px', color: '#059669', fontWeight: '600' }}>
                Strong Signal
              </span>
            </div>
          </div>
        </div>
      )}

      {/* No rides message when online but no requests */}
      {driverStatus === 'online' && rideRequests.length === 0 && (
        <div style={{
          backgroundColor: '#eff6ff',
          margin: '20px',
          borderRadius: '12px',
          padding: '24px',
          textAlign: 'center',
          border: '2px solid #bfdbfe'
        }}>
          <Target size={32} color="#3b82f6" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1e40af', margin: '0 0 8px 0' }}>
            Looking for rides...
          </h3>
          <p style={{ fontSize: '14px', color: '#3730a3', margin: 0 }}>
            You're online and ready to receive ride requests in your area.
          </p>
        </div>
      )}

      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.02); }
          }
          @keyframes slideDown {
            from { opacity: 0; transform: translateX(-50%) translateY(-20px); }
            to { opacity: 1; transform: translateX(-50%) translateY(0); }
          }
        `}
      </style>
    </div>
  );
}