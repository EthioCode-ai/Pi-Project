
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
  Smartphone
} from 'lucide-react';

interface DriverProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  licenseNumber: string;
  licenseState: string;
  licenseExpiry: string;
  profilePhoto?: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  vehicleInfo: {
    make: string;
    model: string;
    year: string;
    color: string;
    licensePlate: string;
    vin: string;
  };
  insurance: {
    company: string;
    policyNumber: string;
    expiryDate: string;
  };
  bankAccount: {
    bankName: string;
    accountType: 'checking' | 'savings';
    routingNumber: string;
    accountNumber: string;
    accountHolderName: string;
  };
  preferences: {
    maxRideDistance: number;
    acceptSharedRides: boolean;
    acceptPetRides: boolean;
    musicPreference: 'classical' | 'pop' | 'rock' | 'jazz' | 'off' | 'rider-choice';
    temperaturePreference: 'cool' | 'warm' | 'rider-choice';
  };
  verificationStatus: {
    email: boolean;
    phone: boolean;
    identity: boolean;
    background: boolean;
    vehicle: boolean;
  };
}

export default function DriverApp() {
  // Check if this is the development route
  const isDevelopmentMode = window.location.pathname === '/driver/dev';
  
  const [currentView, setCurrentView] = useState<'signin' | 'signup' | 'profile' | 'earnings' | 'dashboard'>(
    isDevelopmentMode ? 'dashboard' : 'signin'
  );
  const [isAuthenticated, setIsAuthenticated] = useState(isDevelopmentMode);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const [currentLocation, setCurrentLocation] = useState({ lat: 36.3729, lng: -94.2088 });

  // Auth Form Data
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
    agreeToBackground: false,
    agreeToMarketing: false
  });

  // Driver Profile Data
  const [profileData, setProfileData] = useState<DriverProfile>({
    id: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    licenseNumber: '',
    licenseState: '',
    licenseExpiry: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    },
    emergencyContact: {
      name: '',
      phone: '',
      relationship: ''
    },
    vehicleInfo: {
      make: '',
      model: '',
      year: '',
      color: '',
      licensePlate: '',
      vin: ''
    },
    insurance: {
      company: '',
      policyNumber: '',
      expiryDate: ''
    },
    bankAccount: {
      bankName: '',
      accountType: 'checking',
      routingNumber: '',
      accountNumber: '',
      accountHolderName: ''
    },
    preferences: {
      maxRideDistance: 15,
      acceptSharedRides: true,
      acceptPetRides: false,
      musicPreference: 'rider-choice',
      temperaturePreference: 'rider-choice'
    },
    verificationStatus: {
      email: false,
      phone: false,
      identity: false,
      background: false,
      vehicle: false
    }
  });

  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [earnings, setEarnings] = useState({
    today: 89.50,
    week: 445.25,
    month: 1789.00,
    tips: 142.75,
    trips: 23,
    rating: 4.92
  });

  useEffect(() => {
    // Check if driver is already authenticated
    const savedAuth = localStorage.getItem('rideflow_driver_auth');
    const savedProfile = localStorage.getItem('rideflow_driver_profile');

    if (savedAuth && savedProfile) {
      setIsAuthenticated(true);
      setProfileData(JSON.parse(savedProfile));
      setCurrentView('dashboard');
    }
  }, []);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone: string) => {
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    return phoneRegex.test(phone);
  };

  const validatePassword = (password: string) => {
    return password.length >= 8 && /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    // Validation
    const newErrors: {[key: string]: string} = {};
    if (!validateEmail(authData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!authData.password) {
      newErrors.password = 'Password is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsLoading(false);
      return;
    }

    try {
      // Real API call to backend
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: authData.email,
          password: authData.password
        })
      });

      const data = await response.json();

      if (response.ok && data.user.userType === 'driver') {
        // Store authentication data
        localStorage.setItem('rideflow_driver_auth', JSON.stringify({ 
          token: data.token, 
          userId: data.user.id 
        }));
        localStorage.setItem('rideflow_driver_profile', JSON.stringify(data.user));
        
        setProfileData({
          id: data.user.id,
          firstName: data.user.firstName,
          lastName: data.user.lastName,
          email: data.user.email,
          phone: data.user.phone,
          dateOfBirth: '',
          licenseNumber: '',
          licenseState: '',
          licenseExpiry: '',
          address: { street: '', city: '', state: '', zipCode: '' },
          emergencyContact: { name: '', phone: '', relationship: '' },
          vehicleInfo: { make: '', model: '', year: '', color: '', licensePlate: '', vin: '' },
          insurance: { company: '', policyNumber: '', expiryDate: '' },
          bankAccount: { bankName: '', accountType: 'checking', routingNumber: '', accountNumber: '', accountHolderName: '' },
          preferences: {
            maxRideDistance: 15,
            acceptSharedRides: true,
            acceptPetRides: false,
            musicPreference: 'rider-choice',
            temperaturePreference: 'rider-choice'
          },
          verificationStatus: { email: false, phone: false, identity: false, background: false, vehicle: false }
        });
        
        setIsAuthenticated(true);
        setCurrentView('dashboard');
        showNotification('✅ Welcome back! Signed in successfully.', 'success');
      } else {
        setErrors({ general: data.error || 'Invalid email or password' });
      }
    } catch (error) {
      console.error('Sign in error:', error);
      setErrors({ general: 'Network error. Please try again.' });
    }
    
    setIsLoading(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    // Validation
    const newErrors: {[key: string]: string} = {};
    if (!authData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!authData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    if (!validateEmail(authData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!validatePhone(authData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    if (!validatePassword(authData.password)) {
      newErrors.password = 'Password must be at least 8 characters with uppercase, lowercase, and number';
    }
    if (authData.password !== authData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (!authData.licenseNumber.trim()) {
      newErrors.licenseNumber = 'Driver license number is required';
    }
    if (!authData.vehicleMake.trim()) {
      newErrors.vehicleMake = 'Vehicle make is required';
    }
    if (!authData.vehicleModel.trim()) {
      newErrors.vehicleModel = 'Vehicle model is required';
    }
    if (!authData.vehicleYear.trim()) {
      newErrors.vehicleYear = 'Vehicle year is required';
    }
    if (!authData.licensePlate.trim()) {
      newErrors.licensePlate = 'License plate is required';
    }
    if (!authData.agreeToTerms) {
      newErrors.terms = 'You must agree to the Terms of Service';
    }
    if (!authData.agreeToBackground) {
      newErrors.background = 'You must consent to background check';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsLoading(false);
      return;
    }

    try {
      // Real API call to backend
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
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
        // Store authentication data
        localStorage.setItem('rideflow_driver_auth', JSON.stringify({ 
          token: data.token, 
          userId: data.user.id 
        }));

        const newDriver: DriverProfile = {
          id: data.user.id,
          firstName: data.user.firstName,
          lastName: data.user.lastName,
          email: data.user.email,
          phone: data.user.phone,
          dateOfBirth: '',
          licenseNumber: authData.licenseNumber,
          licenseState: '',
          licenseExpiry: '',
          address: { street: '', city: '', state: '', zipCode: '' },
          emergencyContact: { name: '', phone: '', relationship: '' },
          vehicleInfo: {
            make: authData.vehicleMake,
            model: authData.vehicleModel,
            year: authData.vehicleYear,
            color: '',
            licensePlate: authData.licensePlate,
            vin: ''
          },
          insurance: { company: '', policyNumber: '', expiryDate: '' },
          bankAccount: { bankName: '', accountType: 'checking', routingNumber: '', accountNumber: '', accountHolderName: '' },
          preferences: {
            maxRideDistance: 15,
            acceptSharedRides: true,
            acceptPetRides: false,
            musicPreference: 'rider-choice',
            temperaturePreference: 'rider-choice'
          },
          verificationStatus: { email: false, phone: false, identity: false, background: false, vehicle: false }
        };

        localStorage.setItem('rideflow_driver_profile', JSON.stringify(newDriver));
        setProfileData(newDriver);
        setIsAuthenticated(true);
        setCurrentView('profile');
        showNotification('🎉 Driver account created! Please complete your profile and verification.', 'success');
      } else {
        setErrors({ general: data.error || 'Registration failed' });
      }
    } catch (error) {
      console.error('Sign up error:', error);
      setErrors({ general: 'Network error. Please try again.' });
    }
    
    setIsLoading(false);
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Validation
    const newErrors: {[key: string]: string} = {};
    if (!profileData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!profileData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    if (!profileData.dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
    }
    if (!profileData.address.street.trim()) {
      newErrors.street = 'Street address is required';
    }
    if (!profileData.vehicleInfo.make.trim()) {
      newErrors.vehicleMake = 'Vehicle make is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsLoading(false);
      return;
    }

    // Simulate API call
    setTimeout(() => {
      localStorage.setItem('rideflow_driver_profile', JSON.stringify(profileData));
      showNotification('✅ Driver profile updated successfully!', 'success');
      setIsLoading(false);
      setCurrentView('dashboard');
    }, 1000);
  };

  const sendVerificationEmail = () => {
    setTimeout(() => {
      setProfileData(prev => ({
        ...prev,
        verificationStatus: { ...prev.verificationStatus, email: true }
      }));
      showNotification('📧 Verification email sent! Check your inbox.', 'info');
    }, 1000);
  };

  const sendVerificationSMS = () => {
    setTimeout(() => {
      setProfileData(prev => ({
        ...prev,
        verificationStatus: { ...prev.verificationStatus, phone: true }
      }));
      showNotification('📱 Verification SMS sent! Check your phone.', 'info');
    }, 1000);
  };

  const handleSignOut = () => {
    localStorage.removeItem('rideflow_driver_auth');
    localStorage.removeItem('rideflow_driver_profile');
    setIsAuthenticated(false);
    setCurrentView('signin');
    setIsOnline(false);
    setAuthData({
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
      agreeToBackground: false,
      agreeToMarketing: false
    });
    showNotification('👋 Signed out successfully!', 'info');
  };

  const showNotification = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    // Create notification element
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

    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideDown {
        from { opacity: 0; transform: translateX(-50%) translateY(-20px); }
        to { opacity: 1; transform: translateX(-50%) translateY(0); }
      }
    `;
    document.head.appendChild(style);

    // Remove notification after 4 seconds
    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }
    }, 4000);
  };

  // Real password reset functionality
  const handlePasswordReset = async (email: string) => {
    if (!email || !validateEmail(email)) {
      showNotification('❌ Please enter a valid email address first', 'error');
      return;
    }

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          email: email,
          method: 'email'
        })
      });

      const data = await response.json();

      if (response.ok) {
        showNotification(`📧 Password reset instructions sent to ${email}!`, 'success');
        console.log('Password reset response:', data);
      } else {
        showNotification(`❌ ${data.error || 'Failed to send reset link'}`, 'error');
      }
    } catch (error) {
      console.error('Password reset error:', error);
      showNotification('❌ Network error. Please try again.', 'error');
    }
  };

  const toggleOnlineStatus = () => {
    setIsOnline(!isOnline);
    showNotification(isOnline ? '📴 You are now offline' : '🟢 You are now online and available for rides!', 'info');
  };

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
          padding: '20px',
          textAlign: 'center'
        }}>
          <h1 style={{ fontSize: '28px', fontWeight: '700', margin: '0 0 8px 0' }}>
            π
          </h1>
          <p style={{ fontSize: '16px', opacity: 0.9, margin: 0 }}>
            {currentView === 'signin' ? 'Driver Portal' : 'Join as a Driver'}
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
              onClick={() => setCurrentView('signin')}
              style={{
                flex: 1,
                padding: '12px',
                backgroundColor: currentView === 'signin' ? 'white' : 'transparent',
                color: currentView === 'signin' ? '#1f2937' : '#6b7280',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: currentView === 'signin' ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
              }}
            >
              Sign In
            </button>
            <button
              onClick={() => setCurrentView('signup')}
              style={{
                flex: 1,
                padding: '12px',
                backgroundColor: currentView === 'signup' ? 'white' : 'transparent',
                color: currentView === 'signup' ? '#1f2937' : '#6b7280',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: currentView === 'signup' ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
              }}
            >
              Apply to Drive
            </button>
          </div>

          {currentView === 'signin' && (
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
                {errors.email && (
                  <p style={{ color: '#ef4444', fontSize: '14px', marginTop: '4px' }}>
                    {errors.email}
                  </p>
                )}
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
                {errors.password && (
                  <p style={{ color: '#ef4444', fontSize: '14px', marginTop: '4px' }}>
                    {errors.password}
                  </p>
                )}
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
                  transition: 'all 0.2s',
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
                  '🚗 Sign In to Drive'
                )}
              </button>

              <div style={{
                textAlign: 'center',
                marginTop: '20px',
                fontSize: '14px',
                color: '#6b7280'
              }}>
                Forgot your password?{' '}
                <button
                  type="button"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#3b82f6',
                    textDecoration: 'underline',
                    cursor: 'pointer'
                  }}
                  onClick={() => handlePasswordReset(authData.email)}
                >
                  Reset it here
                </button>
              </div>
            </form>
          )}

          {currentView === 'signup' && (
            <form onSubmit={handleSignUp}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
                marginBottom: '20px'
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    First Name
                  </label>
                  <div style={{ position: 'relative' }}>
                    <User size={20} style={{
                      position: 'absolute',
                      left: '16px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#9ca3af'
                    }} />
                    <input
                      type="text"
                      value={authData.firstName}
                      onChange={(e) => setAuthData({...authData, firstName: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '16px 16px 16px 48px',
                        border: `2px solid ${errors.firstName ? '#ef4444' : '#e5e7eb'}`,
                        borderRadius: '12px',
                        fontSize: '16px',
                        outline: 'none'
                      }}
                      placeholder="First name"
                    />
                  </div>
                  {errors.firstName && (
                    <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                      {errors.firstName}
                    </p>
                  )}
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={authData.lastName}
                    onChange={(e) => setAuthData({...authData, lastName: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '16px',
                      border: `2px solid ${errors.lastName ? '#ef4444' : '#e5e7eb'}`,
                      borderRadius: '12px',
                      fontSize: '16px',
                      outline: 'none'
                    }}
                    placeholder="Last name"
                  />
                  {errors.lastName && (
                    <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                      {errors.lastName}
                    </p>
                  )}
                </div>
              </div>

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
                      outline: 'none'
                    }}
                    placeholder="Enter your email"
                  />
                </div>
                {errors.email && (
                  <p style={{ color: '#ef4444', fontSize: '14px', marginTop: '4px' }}>
                    {errors.email}
                  </p>
                )}
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '8px'
                }}>
                  Phone Number
                </label>
                <div style={{ position: 'relative' }}>
                  <Smartphone size={20} style={{
                    position: 'absolute',
                    left: '16px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#9ca3af'
                  }} />
                  <input
                    type="tel"
                    value={authData.phone}
                    onChange={(e) => setAuthData({...authData, phone: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '16px 16px 16px 48px',
                      border: `2px solid ${errors.phone ? '#ef4444' : '#e5e7eb'}`,
                      borderRadius: '12px',
                      fontSize: '16px',
                      outline: 'none'
                    }}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
                {errors.phone && (
                  <p style={{ color: '#ef4444', fontSize: '14px', marginTop: '4px' }}>
                    {errors.phone}
                  </p>
                )}
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '8px'
                }}>
                  Driver License Number
                </label>
                <div style={{ position: 'relative' }}>
                  <Shield size={20} style={{
                    position: 'absolute',
                    left: '16px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#9ca3af'
                  }} />
                  <input
                    type="text"
                    value={authData.licenseNumber}
                    onChange={(e) => setAuthData({...authData, licenseNumber: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '16px 16px 16px 48px',
                      border: `2px solid ${errors.licenseNumber ? '#ef4444' : '#e5e7eb'}`,
                      borderRadius: '12px',
                      fontSize: '16px',
                      outline: 'none'
                    }}
                    placeholder="Driver license number"
                  />
                </div>
                {errors.licenseNumber && (
                  <p style={{ color: '#ef4444', fontSize: '14px', marginTop: '4px' }}>
                    {errors.licenseNumber}
                  </p>
                )}
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
                marginBottom: '20px'
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    Vehicle Make
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Car size={20} style={{
                      position: 'absolute',
                      left: '16px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#9ca3af'
                    }} />
                    <input
                      type="text"
                      value={authData.vehicleMake}
                      onChange={(e) => setAuthData({...authData, vehicleMake: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '16px 16px 16px 48px',
                        border: `2px solid ${errors.vehicleMake ? '#ef4444' : '#e5e7eb'}`,
                        borderRadius: '12px',
                        fontSize: '16px',
                        outline: 'none'
                      }}
                      placeholder="Toyota"
                    />
                  </div>
                  {errors.vehicleMake && (
                    <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                      {errors.vehicleMake}
                    </p>
                  )}
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    Vehicle Model
                  </label>
                  <input
                    type="text"
                    value={authData.vehicleModel}
                    onChange={(e) => setAuthData({...authData, vehicleModel: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '16px',
                      border: `2px solid ${errors.vehicleModel ? '#ef4444' : '#e5e7eb'}`,
                      borderRadius: '12px',
                      fontSize: '16px',
                      outline: 'none'
                    }}
                    placeholder="Camry"
                  />
                  {errors.vehicleModel && (
                    <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                      {errors.vehicleModel}
                    </p>
                  )}
                </div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
                marginBottom: '20px'
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    Vehicle Year
                  </label>
                  <input
                    type="text"
                    value={authData.vehicleYear}
                    onChange={(e) => setAuthData({...authData, vehicleYear: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '16px',
                      border: `2px solid ${errors.vehicleYear ? '#ef4444' : '#e5e7eb'}`,
                      borderRadius: '12px',
                      fontSize: '16px',
                      outline: 'none'
                    }}
                    placeholder="2020"
                  />
                  {errors.vehicleYear && (
                    <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                      {errors.vehicleYear}
                    </p>
                  )}
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    License Plate
                  </label>
                  <input
                    type="text"
                    value={authData.licensePlate}
                    onChange={(e) => setAuthData({...authData, licensePlate: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '16px',
                      border: `2px solid ${errors.licensePlate ? '#ef4444' : '#e5e7eb'}`,
                      borderRadius: '12px',
                      fontSize: '16px',
                      outline: 'none'
                    }}
                    placeholder="ABC-123"
                  />
                  {errors.licensePlate && (
                    <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                      {errors.licensePlate}
                    </p>
                  )}
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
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
                      outline: 'none'
                    }}
                    placeholder="Create a strong password"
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
                {errors.password && (
                  <p style={{ color: '#ef4444', fontSize: '14px', marginTop: '4px' }}>
                    {errors.password}
                  </p>
                )}
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '8px'
                }}>
                  Confirm Password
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
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={authData.confirmPassword}
                    onChange={(e) => setAuthData({...authData, confirmPassword: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '16px 48px 16px 48px',
                      border: `2px solid ${errors.confirmPassword ? '#ef4444' : '#e5e7eb'}`,
                      borderRadius: '12px',
                      fontSize: '16px',
                      outline: 'none'
                    }}
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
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
                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p style={{ color: '#ef4444', fontSize: '14px', marginTop: '4px' }}>
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              {/* Required Agreements */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  cursor: 'pointer'
                }}>
                  <input
                    type="checkbox"
                    checked={authData.agreeToTerms}
                    onChange={(e) => setAuthData({...authData, agreeToTerms: e.target.checked})}
                    style={{
                      width: '20px',
                      height: '20px',
                      marginTop: '2px',
                      accentColor: '#3b82f6'
                    }}
                  />
                  <span style={{ fontSize: '14px', color: '#374151', lineHeight: '1.5' }}>
                    I agree to π's{' '}
                    <a href="#" style={{ color: '#3b82f6', textDecoration: 'none' }}>
                      Driver Terms of Service
                    </a>{' '}
                    and{' '}
                    <a href="#" style={{ color: '#3b82f6', textDecoration: 'none' }}>
                      Privacy Policy
                    </a>
                  </span>
                </label>
                {errors.terms && (
                  <p style={{ color: '#ef4444', fontSize: '14px', marginTop: '4px' }}>
                    {errors.terms}
                  </p>
                )}
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  cursor: 'pointer'
                }}>
                  <input
                    type="checkbox"
                    checked={authData.agreeToBackground}
                    onChange={(e) => setAuthData({...authData, agreeToBackground: e.target.checked})}
                    style={{
                      width: '20px',
                      height: '20px',
                      marginTop: '2px',
                      accentColor: '#3b82f6'
                    }}
                  />
                  <span style={{ fontSize: '14px', color: '#374151', lineHeight: '1.5' }}>
                    I consent to background check and document verification required for driver approval
                  </span>
                </label>
                {errors.background && (
                  <p style={{ color: '#ef4444', fontSize: '14px', marginTop: '4px' }}>
                    {errors.background}
                  </p>
                )}
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  cursor: 'pointer'
                }}>
                  <input
                    type="checkbox"
                    checked={authData.agreeToMarketing}
                    onChange={(e) => setAuthData({...authData, agreeToMarketing: e.target.checked})}
                    style={{
                      width: '20px',
                      height: '20px',
                      marginTop: '2px',
                      accentColor: '#3b82f6'
                    }}
                  />
                  <span style={{ fontSize: '14px', color: '#374151', lineHeight: '1.5' }}>
                    I'd like to receive driver opportunities, earnings updates, and promotional offers (optional)
                  </span>
                </label>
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
                  background: isLoading ? '#d1d5db' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '16px',
                  fontSize: '16px',
                  fontWeight: '700',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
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
                    Creating Driver Account...
                  </>
                ) : (
                  '🚗 Apply to Drive'
                )}
              </button>

              <div style={{
                backgroundColor: '#eff6ff',
                border: '2px solid #bfdbfe',
                borderRadius: '8px',
                padding: '16px',
                marginTop: '20px'
              }}>
                <p style={{ fontSize: '13px', color: '#1e40af', margin: 0, lineHeight: '1.4' }}>
                  📋 <strong>Next Steps:</strong> After registration, you'll complete document upload, background check, and vehicle inspection before you can start driving.
                </p>
              </div>
            </form>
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

  // Authenticated Driver Views
  if (currentView === 'profile') {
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
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: '700', margin: '0 0 4px 0' }}>
              π Driver Profile
            </h1>
            <p style={{ fontSize: '14px', opacity: 0.8, margin: 0 }}>
              Complete your verification
            </p>
          </div>
          <button
            onClick={handleSignOut}
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: '2px solid rgba(255,255,255,0.2)',
              color: 'white',
              borderRadius: '8px',
              padding: '8px 12px',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Sign Out
          </button>
        </div>

        {/* Navigation */}
        <div style={{
          display: 'flex',
          backgroundColor: 'white',
          borderBottom: '2px solid #e5e7eb'
        }}>
          <button
            onClick={() => setCurrentView('profile')}
            style={{
              flex: 1,
              padding: '16px',
              backgroundColor: '#eff6ff',
              color: '#3b82f6',
              border: 'none',
              borderBottom: '3px solid #3b82f6',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            👤 Profile
          </button>
          <button
            onClick={() => setCurrentView('dashboard')}
            style={{
              flex: 1,
              padding: '16px',
              backgroundColor: 'white',
              color: '#6b7280',
              border: 'none',
              borderBottom: '3px solid transparent',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            🚗 Drive
          </button>
        </div>

        <div style={{ padding: '24px' }}>
          {/* Verification Status */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '24px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
          }}>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '700',
              color: '#1f2937',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <Shield size={20} color="#3b82f6" />
              Driver Verification
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { key: 'email', icon: Mail, label: 'Email Verification' },
                { key: 'phone', icon: Smartphone, label: 'Phone Verification' },
                { key: 'identity', icon: User, label: 'Identity Verification' },
                { key: 'background', icon: Shield, label: 'Background Check' },
                { key: 'vehicle', icon: Car, label: 'Vehicle Inspection' }
              ].map(({ key, icon: Icon, label }) => (
                <div key={key} style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px',
                  backgroundColor: profileData.verificationStatus[key as keyof typeof profileData.verificationStatus] ? '#f0fdf4' : '#fef3c7',
                  borderRadius: '8px',
                  border: `2px solid ${profileData.verificationStatus[key as keyof typeof profileData.verificationStatus] ? '#bbf7d0' : '#fde68a'}`
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Icon size={16} />
                    <span style={{ fontSize: '14px', fontWeight: '600' }}>{label}</span>
                    {profileData.verificationStatus[key as keyof typeof profileData.verificationStatus] && <span style={{ color: '#059669' }}>✓</span>}
                  </div>
                  {!profileData.verificationStatus[key as keyof typeof profileData.verificationStatus] && (key === 'email' || key === 'phone') && (
                    <button
                      onClick={key === 'email' ? sendVerificationEmail : sendVerificationSMS}
                      style={{
                        backgroundColor: '#f59e0b',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer'
                      }}
                    >
                      Verify
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Profile Form */}
          <form onSubmit={handleUpdateProfile}>
            {/* Personal Information */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '16px',
              padding: '20px',
              marginBottom: '24px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
            }}>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '700',
                color: '#1f2937',
                marginBottom: '20px'
              }}>
                Personal Information
              </h3>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
                marginBottom: '20px'
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    First Name
                  </label>
                  <input
                    type="text"
                    value={profileData.firstName}
                    onChange={(e) => setProfileData({...profileData, firstName: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: `2px solid ${errors.firstName ? '#ef4444' : '#e5e7eb'}`,
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={profileData.lastName}
                    onChange={(e) => setProfileData({...profileData, lastName: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: `2px solid ${errors.lastName ? '#ef4444' : '#e5e7eb'}`,
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '8px'
                }}>
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={profileData.dateOfBirth}
                  onChange={(e) => setProfileData({...profileData, dateOfBirth: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: `2px solid ${errors.dateOfBirth ? '#ef4444' : '#e5e7eb'}`,
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Vehicle Information */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '16px',
              padding: '20px',
              marginBottom: '24px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
            }}>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '700',
                color: '#1f2937',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <Car size={20} color="#3b82f6" />
                Vehicle Information
              </h3>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
                marginBottom: '16px'
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    Make
                  </label>
                  <input
                    type="text"
                    value={profileData.vehicleInfo.make}
                    onChange={(e) => setProfileData({
                      ...profileData,
                      vehicleInfo: {...profileData.vehicleInfo, make: e.target.value}
                    })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: `2px solid ${errors.vehicleMake ? '#ef4444' : '#e5e7eb'}`,
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                    placeholder="Toyota"
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    Model
                  </label>
                  <input
                    type="text"
                    value={profileData.vehicleInfo.model}
                    onChange={(e) => setProfileData({
                      ...profileData,
                      vehicleInfo: {...profileData.vehicleInfo, model: e.target.value}
                    })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                    placeholder="Camry"
                  />
                </div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '12px',
                marginBottom: '16px'
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    Year
                  </label>
                  <input
                    type="text"
                    value={profileData.vehicleInfo.year}
                    onChange={(e) => setProfileData({
                      ...profileData,
                      vehicleInfo: {...profileData.vehicleInfo, year: e.target.value}
                    })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                    placeholder="2020"
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    Color
                  </label>
                  <input
                    type="text"
                    value={profileData.vehicleInfo.color}
                    onChange={(e) => setProfileData({
                      ...profileData,
                      vehicleInfo: {...profileData.vehicleInfo, color: e.target.value}
                    })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                    placeholder="Blue"
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    License Plate
                  </label>
                  <input
                    type="text"
                    value={profileData.vehicleInfo.licensePlate}
                    onChange={(e) => setProfileData({
                      ...profileData,
                      vehicleInfo: {...profileData.vehicleInfo, licensePlate: e.target.value}
                    })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                    placeholder="ABC-123"
                  />
                </div>
              </div>
            </div>

            {/* Driver Preferences */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '16px',
              padding: '20px',
              marginBottom: '24px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
            }}>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '700',
                color: '#1f2937',
                marginBottom: '20px'
              }}>
                Driver Preferences
              </h3>

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '8px'
                }}>
                  Maximum Ride Distance (miles)
                </label>
                <select
                  value={profileData.preferences.maxRideDistance}
                  onChange={(e) => setProfileData({
                    ...profileData,
                    preferences: {...profileData.preferences, maxRideDistance: parseInt(e.target.value)}
                  })}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: 'white'
                  }}
                >
                  <option value={10}>10 miles</option>
                  <option value={15}>15 miles</option>
                  <option value={25}>25 miles</option>
                  <option value={50}>50 miles</option>
                  <option value={100}>No limit</option>
                </select>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  cursor: 'pointer'
                }}>
                  <input
                    type="checkbox"
                    checked={profileData.preferences.acceptSharedRides}
                    onChange={(e) => setProfileData({
                      ...profileData,
                      preferences: {...profileData.preferences, acceptSharedRides: e.target.checked}
                    })}
                    style={{
                      width: '20px',
                      height: '20px',
                      accentColor: '#3b82f6'
                    }}
                  />
                  <span style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                    Accept shared rides
                  </span>
                </label>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  cursor: 'pointer'
                }}>
                  <input
                    type="checkbox"
                    checked={profileData.preferences.acceptPetRides}
                    onChange={(e) => setProfileData({
                      ...profileData,
                      preferences: {...profileData.preferences, acceptPetRides: e.target.checked}
                    })}
                    style={{
                      width: '20px',
                      height: '20px',
                      accentColor: '#3b82f6'
                    }}
                  />
                  <span style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                    Accept rides with pets
                  </span>
                </label>
              </div>
            </div>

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
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                marginBottom: '20px'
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
                  Saving...
                </>
              ) : (
                '💾 Save Profile'
              )}
            </button>
          </form>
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
        background: isOnline 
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
            <h1 style={{ fontSize: '24px', fontWeight: '700', margin: '0 0 4px 0' }}>
              π Driver
            </h1>
            <p style={{ fontSize: '14px', opacity: 0.9, margin: 0 }}>
              {isOnline ? '🟢 Online & Available' : '⚫ Offline'}
            </p>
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

        {/* Online Toggle */}
        <button
          onClick={toggleOnlineStatus}
          style={{
            width: '100%',
            background: isOnline ? 'rgba(255,255,255,0.2)' : '#3b82f6',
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
          <Power size={20} />
          {isOnline ? 'Go Offline' : 'Go Online'}
        </button>
      </div>

      {/* Today's Earnings */}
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
            Today's Earnings
          </h3>
          <DollarSign size={20} color="#10b981" />
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '16px'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#10b981' }}>
              ${earnings.today.toFixed(2)}
            </div>
            <div style={{ fontSize: '12px', color: '#6b7280' }}>Total</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#3b82f6' }}>
              {earnings.trips}
            </div>
            <div style={{ fontSize: '12px', color: '#6b7280' }}>Trips</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#f59e0b' }}>
              {earnings.rating}
            </div>
            <div style={{ fontSize: '12px', color: '#6b7280' }}>Rating</div>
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
          gap: '12px'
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
            <BarChart3 size={24} color="#10b981" style={{ margin: '0 auto 8px' }} />
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
              Earnings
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
            <Target size={24} color="#3b82f6" style={{ margin: '0 auto 8px' }} />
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
            <Map size={24} color="#8b5cf6" style={{ margin: '0 auto 8px' }} />
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
              Surge Map
            </div>
          </button>

          <button
            onClick={handleSignOut}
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
            <Power size={24} color="#ef4444" style={{ margin: '0 auto 8px' }} />
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
              Sign Out
            </div>
          </button>
        </div>
      </div>

      {/* Location Status */}
      {isOnline && (
        <div style={{
          backgroundColor: '#eff6ff',
          margin: '0 20px 20px',
          borderRadius: '12px',
          padding: '16px',
          border: '2px solid #bfdbfe'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '8px'
          }}>
            <Navigation size={16} color="#3b82f6" />
            <span style={{ fontSize: '14px', fontWeight: '600', color: '#1e40af' }}>
              Current Location
            </span>
          </div>
          <p style={{ fontSize: '13px', color: '#3730a3', margin: 0 }}>
            Northwest Arkansas • Bentonville Area
          </p>
        </div>
      )}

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
