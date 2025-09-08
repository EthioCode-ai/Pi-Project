import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Lock, Eye, EyeOff, MapPin, Calendar, Shield, CreditCard, Apple, Smartphone } from 'lucide-react';

interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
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
  paymentMethods: PaymentMethod[];
  preferences: {
    defaultTipPercentage: number;
    communicationPreference: 'sms' | 'email' | 'push' | 'all';
    ridePreferences: {
      temperature: 'cool' | 'warm' | 'no-preference';
      music: boolean;
      conversation: 'chatty' | 'quiet' | 'no-preference';
    };
  };
  verificationStatus: {
    email: boolean;
    phone: boolean;
    identity: boolean;
  };
}

interface PaymentMethod {
  id: string;
  type: 'credit' | 'debit' | 'apple_pay' | 'google_pay' | 'paypal';
  name: string;
  details: string;
  last4?: string;
  expiryDate?: string;
  isDefault: boolean;
}

export default function RiderAuth() {
  const [currentView, setCurrentView] = useState<'signin' | 'signup' | 'profile' | 'payment'>('signin');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Auth Form Data
  const [authData, setAuthData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phone: '',
    agreeToTerms: false,
    agreeToMarketing: false
  });

  // Profile Data
  const [profileData, setProfileData] = useState<UserProfile>({
    id: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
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
    paymentMethods: [],
    preferences: {
      defaultTipPercentage: 18,
      communicationPreference: 'all',
      ridePreferences: {
        temperature: 'no-preference',
        music: false,
        conversation: 'no-preference'
      }
    },
    verificationStatus: {
      email: false,
      phone: false,
      identity: false
    }
  });

  // Payment Form Data
  const [paymentForm, setPaymentForm] = useState({
    type: 'credit' as 'credit' | 'debit' | 'apple_pay' | 'google_pay' | 'paypal',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
    billingAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    }
  });

  const [errors, setErrors] = useState<{[key: string]: string}>({});

  // Notification system
  const showNotification = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') => {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 16px 20px;
      border-radius: 8px;
      color: white;
      font-weight: 600;
      font-size: 14px;
      z-index: 10000;
      min-width: 300px;
      max-width: 500px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      transform: translateX(100%);
      transition: transform 0.3s ease-in-out;
      ${type === 'success' ? 'background-color: #10b981;' : ''}
      ${type === 'error' ? 'background-color: #ef4444;' : ''}
      ${type === 'warning' ? 'background-color: #f59e0b;' : ''}
      ${type === 'info' ? 'background-color: #3b82f6;' : ''}
    `;
    
    document.body.appendChild(notification);
    
    // Slide in
    setTimeout(() => {
      notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
      notification.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 300);
    }, 4000);
  };

  useEffect(() => {
    // Check if user is already authenticated
    const savedAuth = localStorage.getItem('rideflow_auth');
    const savedProfile = localStorage.getItem('rideflow_profile');

    if (savedAuth && savedProfile) {
      setIsAuthenticated(true);
      setProfileData(JSON.parse(savedProfile));
      setCurrentView('profile');
      return;
    }

    // Handle OAuth callback
    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get('success');
    const tempToken = urlParams.get('token');
    const error = urlParams.get('error');

    if (error) {
      if (error === 'oauth_cancelled') {
        showNotification('🔄 Google sign in was cancelled', 'info');
      } else {
        showNotification('❌ Google sign in failed. Please try again.', 'error');
      }
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
      return;
    }

    if (success === 'google_login' && tempToken) {
      handleGoogleCallback(tempToken);
    }
  }, []);

  const handleGoogleCallback = async (tempToken: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/google/exchange', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ tempToken })
      });

      const data = await response.json();

      if (response.ok) {
        // Store authentication data
        localStorage.setItem('rideflow_auth', JSON.stringify({ 
          token: data.token, 
          userId: data.user.id 
        }));
        localStorage.setItem('rideflow_profile', JSON.stringify(data.user));
        
        setProfileData({
          id: data.user.id,
          firstName: data.user.firstName,
          lastName: data.user.lastName,
          email: data.user.email,
          phone: data.user.phone || '',
          dateOfBirth: '',
          profilePhoto: data.user.profilePicture,
          address: { street: '', city: '', state: '', zipCode: '' },
          emergencyContact: { name: '', phone: '', relationship: '' },
          paymentMethods: [],
          preferences: {
            defaultTipPercentage: 18,
            communicationPreference: 'all',
            ridePreferences: {
              temperature: 'no-preference',
              music: false,
              conversation: 'no-preference'
            }
          },
          verificationStatus: { 
            email: data.user.emailVerified || false, 
            phone: false, 
            identity: false 
          }
        });
        
        setIsAuthenticated(true);
        setCurrentView('profile');
        showNotification('🎉 Welcome! Signed in with Google successfully.', 'success');
      } else {
        showNotification('❌ Failed to complete Google sign in', 'error');
      }
    } catch (error) {
      console.error('Google callback error:', error);
      showNotification('❌ Network error during Google sign in', 'error');
    }
    
    // Clean up URL
    window.history.replaceState({}, document.title, window.location.pathname);
    setIsLoading(false);
  };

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

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      // Redirect to Google OAuth
      window.location.href = '/api/auth/google';
    } catch (error) {
      console.error('Google sign in error:', error);
      showNotification('❌ Failed to initiate Google sign in', 'error');
      setIsLoading(false);
    }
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

      if (response.ok) {
        // Store authentication data
        localStorage.setItem('rideflow_auth', JSON.stringify({ 
          token: data.token, 
          userId: data.user.id 
        }));
        localStorage.setItem('rideflow_profile', JSON.stringify(data.user));
        
        setProfileData({
          id: data.user.id,
          firstName: data.user.firstName,
          lastName: data.user.lastName,
          email: data.user.email,
          phone: data.user.phone,
          dateOfBirth: '',
          address: { street: '', city: '', state: '', zipCode: '' },
          emergencyContact: { name: '', phone: '', relationship: '' },
          paymentMethods: [],
          preferences: {
            defaultTipPercentage: 18,
            communicationPreference: 'all',
            ridePreferences: {
              temperature: 'no-preference',
              music: false,
              conversation: 'no-preference'
            }
          },
          verificationStatus: { email: false, phone: false, identity: false }
        });
        
        setIsAuthenticated(true);
        setCurrentView('profile');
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
    if (!authData.agreeToTerms) {
      newErrors.terms = 'You must agree to the Terms of Service';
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
          userType: 'rider'
        })
      });

      const data = await response.json();

      if (response.ok) {
        // Store authentication data
        localStorage.setItem('rideflow_auth', JSON.stringify({ 
          token: data.token, 
          userId: data.user.id 
        }));
        localStorage.setItem('rideflow_profile', JSON.stringify(data.user));

        const newUser: UserProfile = {
          id: data.user.id,
          firstName: data.user.firstName,
          lastName: data.user.lastName,
          email: data.user.email,
          phone: data.user.phone,
          dateOfBirth: '',
          address: { street: '', city: '', state: '', zipCode: '' },
          emergencyContact: { name: '', phone: '', relationship: '' },
          paymentMethods: [],
          preferences: {
            defaultTipPercentage: 18,
            communicationPreference: 'all',
            ridePreferences: {
              temperature: 'no-preference',
              music: false,
              conversation: 'no-preference'
            }
          },
          verificationStatus: { email: false, phone: false, identity: false }
        };

        setProfileData(newUser);
        setIsAuthenticated(true);
        setCurrentView('profile');
        showNotification('🎉 Account created successfully! Please complete your profile.', 'success');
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
    if (!profileData.address.city.trim()) {
      newErrors.city = 'City is required';
    }
    if (!profileData.address.state.trim()) {
      newErrors.state = 'State is required';
    }
    if (!profileData.address.zipCode.trim()) {
      newErrors.zipCode = 'ZIP code is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsLoading(false);
      return;
    }

    // Simulate API call
    setTimeout(() => {
      localStorage.setItem('rideflow_profile', JSON.stringify(profileData));

      // Update user in users list
      const existingUsers = JSON.parse(localStorage.getItem('rideflow_users') || '[]');
      const updatedUsers = existingUsers.map((user: any) => 
        user.id === profileData.id ? { ...user, ...profileData } : user
      );
      localStorage.setItem('rideflow_users', JSON.stringify(updatedUsers));

      showNotification('✅ Profile updated successfully!', 'success');
      setIsLoading(false);
    }, 1000);
  };

  const handleAddPaymentMethod = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    // Validation
    const newErrors: {[key: string]: string} = {};
    if (paymentForm.type === 'credit' || paymentForm.type === 'debit') {
      if (!paymentForm.cardNumber || paymentForm.cardNumber.replace(/\s/g, '').length < 16) {
        newErrors.cardNumber = 'Please enter a valid card number';
      }
      if (!paymentForm.expiryDate || !/^\d{2}\/\d{2}$/.test(paymentForm.expiryDate)) {
        newErrors.expiryDate = 'Please enter expiry date in MM/YY format';
      }
      if (!paymentForm.cvv || paymentForm.cvv.length < 3) {
        newErrors.cvv = 'Please enter a valid CVV';
      }
      if (!paymentForm.cardholderName.trim()) {
        newErrors.cardholderName = 'Cardholder name is required';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsLoading(false);
      return;
    }

    // Simulate API call
    setTimeout(() => {
      const newPaymentMethod: PaymentMethod = {
        id: 'payment_' + Date.now(),
        type: paymentForm.type,
        name: paymentForm.type === 'credit' ? 'Credit Card' : 
              paymentForm.type === 'debit' ? 'Debit Card' :
              paymentForm.type === 'apple_pay' ? 'Apple Pay' :
              paymentForm.type === 'google_pay' ? 'Google Pay' : 'PayPal',
        details: paymentForm.type === 'credit' || paymentForm.type === 'debit' 
          ? `****${paymentForm.cardNumber.slice(-4)}` 
          : 'Linked',
        last4: paymentForm.cardNumber.slice(-4),
        expiryDate: paymentForm.expiryDate,
        isDefault: profileData.paymentMethods.length === 0
      };

      const updatedProfile = {
        ...profileData,
        paymentMethods: [...profileData.paymentMethods, newPaymentMethod]
      };

      setProfileData(updatedProfile);
      localStorage.setItem('rideflow_profile', JSON.stringify(updatedProfile));

      // Reset form
      setPaymentForm({
        type: 'credit',
        cardNumber: '',
        expiryDate: '',
        cvv: '',
        cardholderName: '',
        billingAddress: {
          street: '',
          city: '',
          state: '',
          zipCode: ''
        }
      });

      showNotification('💳 Payment method added successfully!', 'success');
      setCurrentView('profile');
      setIsLoading(false);
    }, 1500);
  };

  const sendVerificationEmail = () => {
    // Simulate sending verification email
    setTimeout(() => {
      setProfileData(prev => ({
        ...prev,
        verificationStatus: { ...prev.verificationStatus, email: true }
      }));
      showNotification('📧 Verification email sent! Check your inbox.', 'info');
    }, 1000);
  };

  const sendVerificationSMS = () => {
    // Simulate sending verification SMS
    setTimeout(() => {
      setProfileData(prev => ({
        ...prev,
        verificationStatus: { ...prev.verificationStatus, phone: true }
      }));
      showNotification('📱 Verification SMS sent! Check your phone.', 'info');
    }, 1000);
  };

  const handleSignOut = () => {
    localStorage.removeItem('rideflow_auth');
    localStorage.removeItem('rideflow_profile');
    setIsAuthenticated(false);
    setCurrentView('signin');
    setAuthData({
      email: '',
      password: '',
      confirmPassword: '',
      firstName: '',
      lastName: '',
      phone: '',
      agreeToTerms: false,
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

  // Format card number with spaces
  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  // Format expiry date as MM/YY
  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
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
          method: 'email' // Can be 'email' or 'sms'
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
            {currentView === 'signin' ? 'π' : 'π'}
          </h1>
          <p style={{ fontSize: '16px', opacity: 0.9, margin: 0 }}>
            {currentView === 'signin' ? 'Welcome back!' : 'Join the ride revolution'}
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
              Sign Up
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
                  gap: '8px',
                  marginBottom: '12px'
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
                  '🚀 Sign In'
                )}
              </button>

              {/* Google OAuth Sign In */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isLoading}
                style={{
                  width: '100%',
                  background: 'white',
                  color: '#374151',
                  border: '2px solid #e5e7eb',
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
                onMouseOver={(e) => {
                  if (!isLoading) {
                    e.currentTarget.style.backgroundColor = '#f9fafb';
                    e.currentTarget.style.borderColor = '#d1d5db';
                  }
                }}
                onMouseOut={(e) => {
                  if (!isLoading) {
                    e.currentTarget.style.backgroundColor = 'white';
                    e.currentTarget.style.borderColor = '#e5e7eb';
                  }
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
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
                  <Phone size={20} style={{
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

              {/* Terms and Conditions */}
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
                    I agree to RideFlow's{' '}
                    <a href="#" style={{ color: '#3b82f6', textDecoration: 'none' }}>
                      Terms of Service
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
                    I'd like to receive promotional emails and ride updates (optional)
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
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  marginBottom: '12px'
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
                    Creating Account...
                  </>
                ) : (
                  '🎉 Create Account'
                )}
              </button>

              {/* Google OAuth Sign Up */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isLoading}
                style={{
                  width: '100%',
                  background: 'white',
                  color: '#374151',
                  border: '2px solid #e5e7eb',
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
                onMouseOver={(e) => {
                  if (!isLoading) {
                    e.currentTarget.style.backgroundColor = '#f9fafb';
                    e.currentTarget.style.borderColor = '#d1d5db';
                  }
                }}
                onMouseOut={(e) => {
                  if (!isLoading) {
                    e.currentTarget.style.backgroundColor = 'white';
                    e.currentTarget.style.borderColor = '#e5e7eb';
                  }
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Sign up with Google
              </button>
            </form>
          )}
        </div>

        <style>
          {`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
            .photo-upload-overlay:hover {
              opacity: 1 !important;
            }
          `}
        </style>
      </div>
    );
  }

  // Authenticated views (Profile and Payment setup)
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
            👋 Hi, {profileData.firstName}!
          </h1>
          <p style={{ fontSize: '14px', opacity: 0.8, margin: 0 }}>
            {currentView === 'profile' ? 'Manage your profile' : 'Payment methods'}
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

      {/* Navigation Tabs */}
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
            backgroundColor: currentView === 'profile' ? '#eff6ff' : 'white',
            color: currentView === 'profile' ? '#3b82f6' : '#6b7280',
            border: 'none',
            borderBottom: currentView === 'profile' ? '3px solid #3b82f6' : '3px solid transparent',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          👤 Profile
        </button>
        <button
          onClick={() => setCurrentView('payment')}
          style={{
            flex: 1,
            padding: '16px',
            backgroundColor: currentView === 'payment' ? '#eff6ff' : 'white',
            color: currentView === 'payment' ? '#3b82f6' : '#6b7280',
            border: 'none',
            borderBottom: currentView === 'payment' ? '3px solid #3b82f6' : '3px solid transparent',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          💳 Payment
        </button>
      </div>

      {currentView === 'profile' && (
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
              Account Verification
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px',
                backgroundColor: profileData.verificationStatus.email ? '#f0fdf4' : '#fef3c7',
                borderRadius: '8px',
                border: `2px solid ${profileData.verificationStatus.email ? '#bbf7d0' : '#fde68a'}`
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Mail size={16} />
                  <span style={{ fontSize: '14px', fontWeight: '600' }}>Email</span>
                  {profileData.verificationStatus.email && <span style={{ color: '#059669' }}>✓</span>}
                </div>
                {!profileData.verificationStatus.email && (
                  <button
                    onClick={sendVerificationEmail}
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

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px',
                backgroundColor: profileData.verificationStatus.phone ? '#f0fdf4' : '#fef3c7',
                borderRadius: '8px',
                border: `2px solid ${profileData.verificationStatus.phone ? '#bbf7d0' : '#fde68a'}`
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Phone size={16} />
                  <span style={{ fontSize: '14px', fontWeight: '600' }}>Phone</span>
                  {profileData.verificationStatus.phone && <span style={{ color: '#059669' }}>✓</span>}
                </div>
                {!profileData.verificationStatus.phone && (
                  <button
                    onClick={sendVerificationSMS}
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
            </div>
          </div>

          {/* Profile Form */}
          <form onSubmit={handleUpdateProfile}>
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

              {/* Profile Photo Upload */}
              <div style={{ marginBottom: '20px', textAlign: 'center' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '12px'
                }}>
                  Profile Photo
                </label>
                
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  {/* Photo Preview */}
                  <div style={{
                    width: '120px',
                    height: '120px',
                    borderRadius: '50%',
                    border: '3px solid #e5e7eb',
                    overflow: 'hidden',
                    backgroundColor: '#f3f4f6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '48px',
                    position: 'relative',
                    backgroundImage: profileData.profilePhoto ? `url(${profileData.profilePhoto})` : 'none',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                  }}>
                    {!profileData.profilePhoto && '👤'}
                    
                    {/* Upload overlay */}
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: 'rgba(0,0,0,0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: 0,
                      transition: 'opacity 0.2s',
                      cursor: 'pointer',
                      fontSize: '20px',
                      color: 'white'
                    }}
                    className="photo-upload-overlay"
                    >
                      📷
                    </div>
                  </div>

                  {/* Upload Button */}
                  <div style={{ position: 'relative' }}>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          // Check file size (limit to 5MB)
                          if (file.size > 5 * 1024 * 1024) {
                            showNotification('❌ Photo must be smaller than 5MB', 'error');
                            return;
                          }
                          
                          // Create preview URL
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            const photoUrl = event.target?.result as string;
                            setProfileData({...profileData, profilePhoto: photoUrl});
                            showNotification('📷 Photo uploaded successfully!', 'success');
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      style={{
                        position: 'absolute',
                        opacity: 0,
                        width: '100%',
                        height: '100%',
                        cursor: 'pointer'
                      }}
                      id="photo-upload"
                    />
                    <label
                      htmlFor="photo-upload"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 16px',
                        backgroundColor: '#3b82f6',
                        color: 'white',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        border: 'none',
                        transition: 'backgroundColor 0.2s'
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.backgroundColor = '#2563eb';
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.backgroundColor = '#3b82f6';
                      }}
                    >
                      📷 {profileData.profilePhoto ? 'Change Photo' : 'Upload Photo'}
                    </label>
                  </div>
                  
                  {profileData.profilePhoto && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileData({...profileData, profilePhoto: ''});
                        showNotification('🗑️ Photo removed', 'info');
                      }}
                      style={{
                        backgroundColor: 'transparent',
                        color: '#ef4444',
                        border: '1px solid #ef4444',
                        borderRadius: '6px',
                        padding: '4px 8px',
                        fontSize: '12px',
                        cursor: 'pointer',
                        fontWeight: '500'
                      }}
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
                
                <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '8px' }}>
                  Upload a clear photo of yourself (max 5MB). JPG, PNG, or GIF format.
                </p>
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
                {errors.dateOfBirth && (
                  <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                    {errors.dateOfBirth}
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
                  Email Address
                </label>
                <input
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#f9fafb'
                  }}
                  disabled
                />
                <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
                  Email cannot be changed after registration
                </p>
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
                <input
                  type="tel"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#f9fafb'
                  }}
                  disabled
                />
                <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
                  Contact support to change your phone number
                </p>
              </div>
            </div>

            {/* Address Section */}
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
                <MapPin size={20} color="#3b82f6" />
                Home Address
              </h3>

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '8px'
                }}>
                  Street Address
                </label>
                <input
                  type="text"
                  value={profileData.address.street}
                  onChange={(e) => setProfileData({
                    ...profileData,
                    address: {...profileData.address, street: e.target.value}
                  })}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: `2px solid ${errors.street ? '#ef4444' : '#e5e7eb'}`,
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                  placeholder="123 Main Street"
                />
                {errors.street && (
                  <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                    {errors.street}
                  </p>
                )}
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 80px',
                gap: '12px'
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    City
                  </label>
                  <input
                    type="text"
                    value={profileData.address.city}
                    onChange={(e) => setProfileData({
                      ...profileData,
                      address: {...profileData.address, city: e.target.value}
                    })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: `2px solid ${errors.city ? '#ef4444' : '#e5e7eb'}`,
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                    placeholder="New York"
                  />
                  {errors.city && (
                    <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                      {errors.city}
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
                    State
                  </label>
                  <input
                    type="text"
                    value={profileData.address.state}
                    onChange={(e) => setProfileData({
                      ...profileData,
                      address: {...profileData.address, state: e.target.value}
                    })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: `2px solid ${errors.state ? '#ef4444' : '#e5e7eb'}`,
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                    placeholder="NY"
                  />
                  {errors.state && (
                    <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                      {errors.state}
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
                    ZIP
                  </label>
                  <input
                    type="text"
                    value={profileData.address.zipCode}
                    onChange={(e) => setProfileData({
                      ...profileData,
                      address: {...profileData.address, zipCode: e.target.value}
                    })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: `2px solid ${errors.zipCode ? '#ef4444' : '#e5e7eb'}`,
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                    placeholder="10001"
                  />
                  {errors.zipCode && (
                    <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                      {errors.zipCode}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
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
                Emergency Contact
              </h3>

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '8px'
                }}>
                  Contact Name
                </label>
                <input
                  type="text"
                  value={profileData.emergencyContact.name}
                  onChange={(e) => setProfileData({
                    ...profileData,
                    emergencyContact: {...profileData.emergencyContact, name: e.target.value}
                  })}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                  placeholder="John Doe"
                />
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px'
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={profileData.emergencyContact.phone}
                    onChange={(e) => setProfileData({
                      ...profileData,
                      emergencyContact: {...profileData.emergencyContact, phone: e.target.value}
                    })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                    placeholder="+1 (555) 987-6543"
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
                    Relationship
                  </label>
                  <select
                    value={profileData.emergencyContact.relationship}
                    onChange={(e) => setProfileData({
                      ...profileData,
                      emergencyContact: {...profileData.emergencyContact, relationship: e.target.value}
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
                    <option value="">Select relationship</option>
                    <option value="parent">Parent</option>
                    <option value="spouse">Spouse</option>
                    <option value="sibling">Sibling</option>
                    <option value="friend">Friend</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Preferences */}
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
                Ride Preferences
              </h3>

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '8px'
                }}>
                  Default Tip Percentage
                </label>
                <select
                  value={profileData.preferences.defaultTipPercentage}
                  onChange={(e) => setProfileData({
                    ...profileData,
                    preferences: {...profileData.preferences, defaultTipPercentage: parseInt(e.target.value)}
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
                  <option value={0}>No tip</option>
                  <option value={15}>15%</option>
                  <option value={18}>18%</option>
                  <option value={20}>20%</option>
                  <option value={25}>25%</option>
                </select>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '8px'
                }}>
                  Temperature Preference
                </label>
                <select
                  value={profileData.preferences.ridePreferences.temperature}
                  onChange={(e) => setProfileData({
                    ...profileData,
                    preferences: {
                      ...profileData.preferences,
                      ridePreferences: {
                        ...profileData.preferences.ridePreferences,
                        temperature: e.target.value as 'cool' | 'warm' | 'no-preference'
                      }
                    }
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
                  <option value="no-preference">No preference</option>
                  <option value="cool">Cool</option>
                  <option value="warm">Warm</option>
                </select>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '8px'
                }}>
                  Conversation Level
                </label>
                <select
                  value={profileData.preferences.ridePreferences.conversation}
                  onChange={(e) => setProfileData({
                    ...profileData,
                    preferences: {
                      ...profileData.preferences,
                      ridePreferences: {
                        ...profileData.preferences.ridePreferences,
                        conversation: e.target.value as 'chatty' | 'quiet' | 'no-preference'
                      }
                    }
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
                  <option value="no-preference">No preference</option>
                  <option value="chatty">Chatty</option>
                  <option value="quiet">Quiet ride</option>
                </select>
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
      )}

      {currentView === 'payment' && (
        <div style={{ padding: '24px' }}>
          {/* Current Payment Methods */}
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
              <CreditCard size={20} color="#3b82f6" />
              Payment Methods
            </h3>

            {profileData.paymentMethods.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '32px 20px',
                color: '#6b7280'
              }}>
                <CreditCard size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
                <p style={{ fontSize: '16px', marginBottom: '8px' }}>No payment methods added</p>
                <p style={{ fontSize: '14px' }}>Add a payment method to start booking rides</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {profileData.paymentMethods.map((method) => (
                  <div key={method.id} style={{
                    padding: '16px',
                    border: `2px solid ${method.isDefault ? '#10b981' : '#e5e7eb'}`,
                    borderRadius: '12px',
                    backgroundColor: method.isDefault ? '#f0fdf4' : 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ fontSize: '24px' }}>
                        {method.type === 'credit' && '💳'}
                        {method.type === 'debit' && '💳'}
                        {method.type === 'apple_pay' && '🍎'}
                        {method.type === 'google_pay' && '🔵'}
                        {method.type === 'paypal' && '🌐'}
                      </div>
                      <div>
                        <div style={{ fontWeight: '600', color: '#1f2937' }}>
                          {method.name} {method.details}
                        </div>
                        {method.expiryDate && (
                          <div style={{ fontSize: '12px', color: '#6b7280' }}>
                            Expires {method.expiryDate}
                          </div>
                        )}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {method.isDefault && (
                        <span style={{
                          fontSize: '10px',
                          backgroundColor: '#10b981',
                          color: 'white',
                          padding: '4px 8px',
                          borderRadius: '12px',
                          fontWeight: '600'
                        }}>
                          DEFAULT
                        </span>
                      )}
                      <button
                        onClick={() => {
                          // Remove payment method
                          const updatedMethods = profileData.paymentMethods.filter(m => m.id !== method.id);
                          const updatedProfile = {...profileData, paymentMethods: updatedMethods};
                          setProfileData(updatedProfile);
                          localStorage.setItem('rideflow_profile', JSON.stringify(updatedProfile));
                          showNotification('🗑️ Payment method removed', 'info');
                        }}
                        style={{
                          backgroundColor: '#ef4444',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          padding: '4px 8px',
                          fontSize: '12px',
                          fontWeight: '600',
                          cursor: 'pointer'
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add Payment Method Form */}
          <form onSubmit={handleAddPaymentMethod}>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '16px',
              padding: '20px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
            }}>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '700',
                color: '#1f2937',
                marginBottom: '20px'
              }}>
                Add Payment Method
              </h3>

              {/* Payment Type Selection */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '12px'
                }}>
                  Payment Type
                </label>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '8px'
                }}>
                  {[
                    { type: 'credit', icon: '💳', label: 'Credit Card' },
                    { type: 'debit', icon: '💳', label: 'Debit Card' },
                    { type: 'apple_pay', icon: '🍎', label: 'Apple Pay' },
                    { type: 'google_pay', icon: '🔵', label: 'Google Pay' }
                  ].map((option) => (
                    <button
                      key={option.type}
                      type="button"
                      onClick={() => setPaymentForm({...paymentForm, type: option.type as any})}
                      style={{
                        padding: '12px',
                        border: `2px solid ${paymentForm.type === option.type ? '#3b82f6' : '#e5e7eb'}`,
                        borderRadius: '8px',
                        backgroundColor: paymentForm.type === option.type ? '#eff6ff' : 'white',
                        color: paymentForm.type === option.type ? '#3b82f6' : '#374151',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        fontSize: '14px',
                        fontWeight: '600'
                      }}
                    >
                      <span style={{ fontSize: '18px' }}>{option.icon}</span>
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {(paymentForm.type === 'credit' || paymentForm.type === 'debit') && (
                <>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#374151',
                      marginBottom: '8px'
                    }}>
                      Card Number
                    </label>
                    <input
                      type="text"
                      value={paymentForm.cardNumber}
                      onChange={(e) => setPaymentForm({
                        ...paymentForm,
                        cardNumber: formatCardNumber(e.target.value)
                      })}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: `2px solid ${errors.cardNumber ? '#ef4444' : '#e5e7eb'}`,
                        borderRadius: '8px',
                        fontSize: '16px',
                        outline: 'none',
                        letterSpacing: '2px'
                      }}
                      placeholder="1234 5678 9012 3456"
                      maxLength={19}
                    />
                    {errors.cardNumber && (
                      <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                        {errors.cardNumber}
                      </p>
                    )}
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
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
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        value={paymentForm.expiryDate}
                        onChange={(e) => setPaymentForm({
                          ...paymentForm,
                          expiryDate: formatExpiryDate(e.target.value)
                        })}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: `2px solid ${errors.expiryDate ? '#ef4444' : '#e5e7eb'}`,
                          borderRadius: '8px',
                          fontSize: '16px',
                          outline: 'none'
                        }}
                        placeholder="MM/YY"
                        maxLength={5}
                      />
                      {errors.expiryDate && (
                        <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                          {errors.expiryDate}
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
                        CVV
                      </label>
                      <input
                        type="text"
                        value={paymentForm.cvv}
                        onChange={(e) => setPaymentForm({
                          ...paymentForm,
                          cvv: e.target.value.replace(/\D/g, '').substring(0, 4)
                        })}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: `2px solid ${errors.cvv ? '#ef4444' : '#e5e7eb'}`,
                          borderRadius: '8px',
                          fontSize: '16px',
                          outline: 'none'
                        }}
                        placeholder="123"
                        maxLength={4}
                      />
                      {errors.cvv && (
                        <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                          {errors.cvv}
                        </p>
                      )}
                    </div>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#374151',
                      marginBottom: '8px'
                    }}>
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      value={paymentForm.cardholderName}
                      onChange={(e) => setPaymentForm({
                        ...paymentForm,
                        cardholderName: e.target.value
                      })}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: `2px solid ${errors.cardholderName ? '#ef4444' : '#e5e7eb'}`,
                        borderRadius: '8px',
                        fontSize: '16px',
                        outline: 'none'
                      }}
                      placeholder="John Doe"
                    />
                    {errors.cardholderName && (
                      <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                        {errors.cardholderName}
                      </p>
                    )}
                  </div>
                </>
              )}

              {(paymentForm.type === 'apple_pay' || paymentForm.type === 'google_pay') && (
                <div style={{
                  backgroundColor: '#f8fafc',
                  borderRadius: '8px',
                  padding: '16px',
                  marginBottom: '20px',
                  textAlign: 'center',
                  border: '2px solid #e2e8f0'
                }}>
                  <div style={{ fontSize: '48px', marginBottom: '12px' }}>
                    {paymentForm.type === 'apple_pay' ? '🍎' : '🔵'}
                  </div>
                  <p style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>
                    {paymentForm.type === 'apple_pay' ? 'Apple Pay' : 'Google Pay'} Setup
                  </p>
                  <p style={{ fontSize: '14px', color: '#6b7280' }}>
                    You'll be redirected to complete the setup with {paymentForm.type === 'apple_pay' ? 'Apple' : 'Google'}.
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
                    Adding...
                  </>
                ) : (
                  '💳 Add Payment Method'
                )}
              </button>
            </div>
          </form>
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