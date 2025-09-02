import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Save,
  RefreshCw,
  Database,
  Mail,
  Bell,
  MapPin,
  DollarSign,
  Shield,
  Users,
  Car,
  Clock,
  Toggle,
  Check,
  X,
  User,
  CreditCard,
  Smartphone,
  Globe,
  Volume2,
  Moon,
  Sun,
  Navigation,
  AlertTriangle,
  Star
} from 'lucide-react';

const Settings: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [lastSaved, setLastSaved] = useState<string>('');
  const [activeTab, setActiveTab] = useState('general');

  // General Settings
  const [generalSettings, setGeneralSettings] = useState({
    siteName: 'RideFlow Admin',
    siteDescription: 'Advanced Ride-Sharing Management Platform',
    defaultTimezone: 'America/Los_Angeles',
    currency: 'USD',
    language: 'en',
    maintenanceMode: false,
    debugMode: false
  });

  // Ride Settings
  const [rideSettings, setRideSettings] = useState({
    baseFare: 2.50,
    perMileRate: 1.85,
    perMinuteRate: 0.35,
    bookingFee: 1.50,
    cancellationFee: 3.00,
    maxRideRadius: 25,
    allowScheduledRides: true,
    acceptPets: false,
    acceptTeens: false,
    surgeMultiplierMax: 3.0,
    driverCommission: 75
  });

  // Notification Settings
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: true,
    pushNotifications: true,
    riderNotifications: true,
    driverNotifications: true,
    adminAlerts: true,
    systemMaintenanceAlerts: true,
    paymentFailureAlerts: true
  });

  // Security Settings
  const [securitySettings, setSecuritySettings] = useState({
    requireTwoFactor: false,
    sessionTimeout: 60,
    maxLoginAttempts: 5,
    passwordMinLength: 8,
    requirePasswordComplexity: true,
    allowRememberMe: true,
    apiRateLimit: 100,
    enableAuditLogging: true
  });

  // Map Settings
  const [mapSettings, setMapSettings] = useState({
    defaultMapType: 'roadmap',
    enableTraffic: true,
    enableTransit: true,
    defaultZoom: 13,
    enableGeolocation: true,
    mapProvider: 'google',
    updateInterval: 5000,
    showDriverLocations: true
  });

  // Rider App Settings
  const [riderAppSettings, setRiderAppSettings] = useState({
    enableLocationSharing: true,
    autoRequestRides: false,
    preferredPaymentMethod: 'card',
    enablePushNotifications: true,
    allowPhoneCalls: true,
    enableInAppMessaging: true,
    automaticTipping: false,
    defaultTipPercentage: 15,
    saveRideHistory: true,
    shareETA: true,
    enableRideSharing: true,
    preferredVehicleType: 'standard',
    enableAccessibility: false,
    voiceInstructions: true,
    darkMode: false,
    mapStyle: 'standard',
    showNearbyDrivers: true,
    enableSafetyFeatures: true,
    emergencyContacts: [],
    ridePreferences: {
      musicAllowed: true,
      conversationLevel: 'normal',
      temperaturePreference: 'cool',
      petFriendly: false
    }
  });

  // Payment Settings
  const [paymentSettings, setPaymentSettings] = useState({
    enableApplePay: true,
    enableGooglePay: true,
    enableCreditCards: true,
    enableDebitCards: true,
    enableDigitalWallets: true,
    autoPayEnabled: true,
    receiptDelivery: 'email',
    taxCalculation: 'automatic',
    internationalPayments: false,
    fraudDetection: true,
    paymentRetries: 3
  });

  // Privacy Settings
  const [privacySettings, setPrivacySettings] = useState({
    shareLocationData: true,
    shareRideHistory: false,
    shareContactInfo: false,
    allowDataCollection: true,
    enableAnalytics: true,
    thirdPartySharing: false,
    marketingEmails: true,
    profileVisibility: 'drivers_only',
    dataRetention: '2_years',
    allowLocationTracking: true
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = () => {
    // Load settings from localStorage
    const savedGeneral = localStorage.getItem('admin_general_settings');
    const savedRide = localStorage.getItem('admin_ride_settings');
    const savedNotification = localStorage.getItem('admin_notification_settings');
    const savedSecurity = localStorage.getItem('admin_security_settings');
    const savedMap = localStorage.getItem('admin_map_settings');
    const savedRiderApp = localStorage.getItem('admin_rider_app_settings');
    const savedPayment = localStorage.getItem('admin_payment_settings');
    const savedPrivacy = localStorage.getItem('admin_privacy_settings');
    const savedTime = localStorage.getItem('admin_settings_last_saved');

    if (savedGeneral) setGeneralSettings(JSON.parse(savedGeneral));
    if (savedRide) setRideSettings(JSON.parse(savedRide));
    if (savedNotification) setNotificationSettings(JSON.parse(savedNotification));
    if (savedSecurity) setSecuritySettings(JSON.parse(savedSecurity));
    if (savedMap) setMapSettings(JSON.parse(savedMap));
    if (savedRiderApp) setRiderAppSettings(JSON.parse(savedRiderApp));
    if (savedPayment) setPaymentSettings(JSON.parse(savedPayment));
    if (savedPrivacy) setPrivacySettings(JSON.parse(savedPrivacy));
    if (savedTime) setLastSaved(savedTime);
  };

  const saveAllSettings = async () => {
    setIsLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Save to localStorage
      localStorage.setItem('admin_general_settings', JSON.stringify(generalSettings));
      localStorage.setItem('admin_ride_settings', JSON.stringify(rideSettings));
      localStorage.setItem('admin_notification_settings', JSON.stringify(notificationSettings));
      localStorage.setItem('admin_security_settings', JSON.stringify(securitySettings));
      localStorage.setItem('admin_map_settings', JSON.stringify(mapSettings));
      localStorage.setItem('admin_rider_app_settings', JSON.stringify(riderAppSettings));
      localStorage.setItem('admin_payment_settings', JSON.stringify(paymentSettings));
      localStorage.setItem('admin_privacy_settings', JSON.stringify(privacySettings));

      const saveTime = new Date().toLocaleString();
      localStorage.setItem('admin_settings_last_saved', saveTime);
      setLastSaved(saveTime);

      // Send settings to backend with proper error handling
      try {
        const response = await fetch('/api/settings/update-all', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            general: generalSettings,
            ride: rideSettings,
            notifications: notificationSettings,
            security: securitySettings,
            map: mapSettings,
            riderApp: riderAppSettings,
            payment: paymentSettings,
            privacy: privacySettings
          })
        });

        if (response.ok) {
          showNotification('✅ All settings saved successfully!', 'success');
        } else {
          console.warn('Server sync failed:', response.status);
          showNotification('⚠️ Settings saved locally but server sync failed', 'warning');
        }
      } catch (error) {
        console.warn('Server unavailable:', error);
        showNotification('⚠️ Settings saved locally but server unavailable', 'warning');
      }

    } catch (error) {
      console.error('Settings save error:', error);
      showNotification('❌ Failed to save settings', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const resetToDefaults = () => {
    if (confirm('Are you sure you want to reset all settings to default values? This action cannot be undone.')) {
      // Reset all settings to defaults
      setGeneralSettings({
        siteName: 'RideFlow Admin',
        siteDescription: 'Advanced Ride-Sharing Management Platform',
        defaultTimezone: 'America/Los_Angeles',
        currency: 'USD',
        language: 'en',
        maintenanceMode: false,
        debugMode: false
      });

      setRideSettings({
        baseFare: 2.50,
        perMileRate: 1.85,
        perMinuteRate: 0.35,
        bookingFee: 1.50,
        cancellationFee: 3.00,
        maxRideRadius: 25,
        allowScheduledRides: true,
        acceptPets: false,
        acceptTeens: false,
        surgeMultiplierMax: 3.0,
        driverCommission: 75
      });

      setRiderAppSettings({
        enableLocationSharing: true,
        autoRequestRides: false,
        preferredPaymentMethod: 'card',
        enablePushNotifications: true,
        allowPhoneCalls: true,
        enableInAppMessaging: true,
        automaticTipping: false,
        defaultTipPercentage: 15,
        saveRideHistory: true,
        shareETA: true,
        enableRideSharing: true,
        preferredVehicleType: 'standard',
        enableAccessibility: false,
        voiceInstructions: true,
        darkMode: false,
        mapStyle: 'standard',
        showNearbyDrivers: true,
        enableSafetyFeatures: true,
        emergencyContacts: [],
        ridePreferences: {
          musicAllowed: true,
          conversationLevel: 'normal',
          temperaturePreference: 'cool',
          petFriendly: false
        }
      });

      showNotification('🔄 Settings reset to defaults', 'info');
    }
  };

  const showNotification = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : type === 'warning' ? '#f59e0b' : '#3b82f6'};
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 14px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      z-index: 10000;
      animation: slideIn 0.3s ease-out;
      max-width: 300px;
    `;

    notification.textContent = message;
    document.body.appendChild(notification);

    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideIn {
        from { opacity: 0; transform: translateX(100%); }
        to { opacity: 1; transform: translateX(0); }
      }
    `;
    document.head.appendChild(style);

    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }
    }, 4000);
  };

  const ToggleSwitch = ({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) => (
    <div
      onClick={() => onChange(!checked)}
      style={{
        width: '44px',
        height: '24px',
        backgroundColor: checked ? '#10b981' : '#d1d5db',
        borderRadius: '12px',
        position: 'relative',
        cursor: 'pointer',
        transition: 'all 0.2s ease'
      }}
    >
      <div
        style={{
          width: '20px',
          height: '20px',
          backgroundColor: 'white',
          borderRadius: '50%',
          position: 'absolute',
          top: '2px',
          left: checked ? '22px' : '2px',
          transition: 'all 0.2s ease',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
        }}
      />
    </div>
  );

  const handleGeneralChange = (key: string, value: any) => {
    setGeneralSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleRideChange = (key: string, value: any) => {
    setRideSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleNotificationChange = (key: string, value: boolean) => {
    setNotificationSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSecurityChange = (key: string, value: any) => {
    setSecuritySettings(prev => ({ ...prev, [key]: value }));
  };

  const handleMapChange = (key: string, value: any) => {
    setMapSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleRiderAppChange = (key: string, value: any) => {
    setRiderAppSettings(prev => ({ ...prev, [key]: value }));
  };

  const handlePaymentChange = (key: string, value: any) => {
    setPaymentSettings(prev => ({ ...prev, [key]: value }));
  };

  const handlePrivacyChange = (key: string, value: any) => {
    setPrivacySettings(prev => ({ ...prev, [key]: value }));
  };

  const tabs = [
    { id: 'general', label: 'General', icon: SettingsIcon },
    { id: 'ride', label: 'Ride Settings', icon: Car },
    { id: 'rider-app', label: 'Rider App', icon: Smartphone },
    { id: 'payment', label: 'Payment', icon: CreditCard },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'maps', label: 'Maps', icon: MapPin },
    { id: 'privacy', label: 'Privacy', icon: User }
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b', margin: '0 0 8px 0' }}>
            System Settings
          </h2>
          <p style={{ fontSize: '16px', color: '#64748b', margin: 0 }}>
            Configure platform settings and preferences
            {lastSaved && (
              <span style={{ marginLeft: '16px', fontSize: '14px', color: '#10b981' }}>
                Last saved: {lastSaved}
              </span>
            )}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={resetToDefaults}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#6b7280',
              color: 'white',
              border: 'none',
              padding: '12px 20px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            <RefreshCw size={16} />
            Reset to Defaults
          </button>
          <button
            onClick={saveAllSettings}
            disabled={isLoading}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#10b981',
              color: 'white',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.7 : 1
            }}
          >
            {isLoading ? (
              <div style={{
                width: '16px',
                height: '16px',
                border: '2px solid #ffffff40',
                borderTop: '2px solid white',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }} />
            ) : <Save size={16} />}
            {isLoading ? 'Saving...' : 'Save All Settings'}
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid #e2e8f0',
        marginBottom: '32px',
        overflowX: 'auto'
      }}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 20px',
                border: 'none',
                backgroundColor: 'transparent',
                color: activeTab === tab.id ? '#3b82f6' : '#64748b',
                borderBottom: activeTab === tab.id ? '2px solid #3b82f6' : '2px solid transparent',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap'
              }}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div style={{ minHeight: '500px' }}>
        {/* General Settings Tab */}
        {activeTab === 'general' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
            {/* Left Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '32px'
              }}>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#1e293b',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <SettingsIcon size={20} color="#3b82f6" />
                  General Settings
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                      Site Name
                    </label>
                    <input
                      type="text"
                      value={generalSettings.siteName}
                      onChange={(e) => handleGeneralChange('siteName', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                      Site Description
                    </label>
                    <textarea
                      value={generalSettings.siteDescription}
                      onChange={(e) => handleGeneralChange('siteDescription', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        minHeight: '80px',
                        resize: 'vertical'
                      }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                        Default Timezone
                      </label>
                      <select
                        value={generalSettings.defaultTimezone}
                        onChange={(e) => handleGeneralChange('defaultTimezone', e.target.value)}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px',
                          backgroundColor: 'white'
                        }}
                      >
                        <option value="America/Los_Angeles">Pacific Time</option>
                        <option value="America/Denver">Mountain Time</option>
                        <option value="America/Chicago">Central Time</option>
                        <option value="America/New_York">Eastern Time</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                        Currency
                      </label>
                      <select
                        value={generalSettings.currency}
                        onChange={(e) => handleGeneralChange('currency', e.target.value)}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px',
                          backgroundColor: 'white'
                        }}
                      >
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="GBP">GBP (£)</option>
                        <option value="CAD">CAD ($)</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Maintenance Mode</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Disable public access to the platform</div>
                    </div>
                    <ToggleSwitch
                      checked={generalSettings.maintenanceMode}
                      onChange={(checked) => handleGeneralChange('maintenanceMode', checked)}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Debug Mode</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Enable detailed logging and error reporting</div>
                    </div>
                    <ToggleSwitch
                      checked={generalSettings.debugMode}
                      onChange={(checked) => handleGeneralChange('debugMode', checked)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Ride Settings Tab */}
        {activeTab === 'ride' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '32px'
              }}>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#1e293b',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <Car size={20} color="#3b82f6" />
                  Ride Settings
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                        Base Fare ($)
                      </label>
                      <input
                        type="number"
                        step="0.25"
                        value={rideSettings.baseFare}
                        onChange={(e) => handleRideChange('baseFare', parseFloat(e.target.value))}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                        Per Mile Rate ($)
                      </label>
                      <input
                        type="number"
                        step="0.05"
                        value={rideSettings.perMileRate}
                        onChange={(e) => handleRideChange('perMileRate', parseFloat(e.target.value))}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                        Per Minute Rate ($)
                      </label>
                      <input
                        type="number"
                        step="0.05"
                        value={rideSettings.perMinuteRate}
                        onChange={(e) => handleRideChange('perMinuteRate', parseFloat(e.target.value))}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                        Driver Commission (%)
                      </label>
                      <input
                        type="number"
                        min="50"
                        max="95"
                        value={rideSettings.driverCommission}
                        onChange={(e) => handleRideChange('driverCommission', parseInt(e.target.value))}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Accept Pets</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Allow riders to bring pets on rides</div>
                    </div>
                    <ToggleSwitch
                      checked={rideSettings.acceptPets}
                      onChange={(checked) => handleRideChange('acceptPets', checked)}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Accept Teens</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Allow unaccompanied minors (13-17) to book rides</div>
                    </div>
                    <ToggleSwitch
                      checked={rideSettings.acceptTeens}
                      onChange={(checked) => handleRideChange('acceptTeens', checked)}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Allow Scheduled Rides</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Enable advance booking of rides</div>
                    </div>
                    <ToggleSwitch
                      checked={rideSettings.allowScheduledRides}
                      onChange={(checked) => handleRideChange('allowScheduledRides', checked)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Rider App Settings Tab */}
        {activeTab === 'rider-app' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
            {/* Left Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Core Features */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '32px'
              }}>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#1e293b',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <Smartphone size={20} color="#3b82f6" />
                  Core Features
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Location Sharing</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Share real-time location with drivers</div>
                    </div>
                    <ToggleSwitch
                      checked={riderAppSettings.enableLocationSharing}
                      onChange={(checked) => handleRiderAppChange('enableLocationSharing', checked)}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Push Notifications</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Receive ride updates and alerts</div>
                    </div>
                    <ToggleSwitch
                      checked={riderAppSettings.enablePushNotifications}
                      onChange={(checked) => handleRiderAppChange('enablePushNotifications', checked)}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Phone Calls</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Allow drivers to call you directly</div>
                    </div>
                    <ToggleSwitch
                      checked={riderAppSettings.allowPhoneCalls}
                      onChange={(checked) => handleRiderAppChange('allowPhoneCalls', checked)}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>In-App Messaging</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Chat with drivers during rides</div>
                    </div>
                    <ToggleSwitch
                      checked={riderAppSettings.enableInAppMessaging}
                      onChange={(checked) => handleRiderAppChange('enableInAppMessaging', checked)}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Share ETA</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Let contacts track your ride progress</div>
                    </div>
                    <ToggleSwitch
                      checked={riderAppSettings.shareETA}
                      onChange={(checked) => handleRiderAppChange('shareETA', checked)}
                    />
                  </div>
                </div>
              </div>

              {/* Payment & Tipping */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '32px'
              }}>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#1e293b',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <DollarSign size={20} color="#3b82f6" />
                  Payment & Tipping
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                      Preferred Payment Method
                    </label>
                    <select
                      value={riderAppSettings.preferredPaymentMethod}
                      onChange={(e) => handleRiderAppChange('preferredPaymentMethod', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        backgroundColor: 'white'
                      }}
                    >
                      <option value="card">Credit/Debit Card</option>
                      <option value="apple_pay">Apple Pay</option>
                      <option value="google_pay">Google Pay</option>
                      <option value="paypal">PayPal</option>
                      <option value="cash">Cash</option>
                    </select>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Automatic Tipping</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Automatically add tip to rides</div>
                    </div>
                    <ToggleSwitch
                      checked={riderAppSettings.automaticTipping}
                      onChange={(checked) => handleRiderAppChange('automaticTipping', checked)}
                    />
                  </div>

                  {riderAppSettings.automaticTipping && (
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                        Default Tip Percentage (%)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="30"
                        value={riderAppSettings.defaultTipPercentage}
                        onChange={(e) => handleRiderAppChange('defaultTipPercentage', parseInt(e.target.value))}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* User Experience */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '32px'
              }}>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#1e293b',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <User size={20} color="#3b82f6" />
                  User Experience
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                      Preferred Vehicle Type
                    </label>
                    <select
                      value={riderAppSettings.preferredVehicleType}
                      onChange={(e) => handleRiderAppChange('preferredVehicleType', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        backgroundColor: 'white'
                      }}
                    >
                      <option value="economy">Economy</option>
                      <option value="standard">Standard</option>
                      <option value="xl">XL</option>
                      <option value="premium">Premium</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                      Map Style
                    </label>
                    <select
                      value={riderAppSettings.mapStyle}
                      onChange={(e) => handleRiderAppChange('mapStyle', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        backgroundColor: 'white'
                      }}
                    >
                      <option value="standard">Standard</option>
                      <option value="satellite">Satellite</option>
                      <option value="hybrid">Hybrid</option>
                      <option value="terrain">Terrain</option>
                    </select>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Dark Mode</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Use dark theme for the app</div>
                    </div>
                    <ToggleSwitch
                      checked={riderAppSettings.darkMode}
                      onChange={(checked) => handleRiderAppChange('darkMode', checked)}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Voice Instructions</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Hear turn-by-turn navigation</div>
                    </div>
                    <ToggleSwitch
                      checked={riderAppSettings.voiceInstructions}
                      onChange={(checked) => handleRiderAppChange('voiceInstructions', checked)}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Show Nearby Drivers</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Display available drivers on map</div>
                    </div>
                    <ToggleSwitch
                      checked={riderAppSettings.showNearbyDrivers}
                      onChange={(checked) => handleRiderAppChange('showNearbyDrivers', checked)}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Accessibility Features</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Enable accessibility options</div>
                    </div>
                    <ToggleSwitch
                      checked={riderAppSettings.enableAccessibility}
                      onChange={(checked) => handleRiderAppChange('enableAccessibility', checked)}
                    />
                  </div>
                </div>
              </div>

              {/* Safety & Security */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '32px'
              }}>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#1e293b',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <Shield size={20} color="#3b82f6" />
                  Safety & Security
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Safety Features</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Emergency button and safety check-ins</div>
                    </div>
                    <ToggleSwitch
                      checked={riderAppSettings.enableSafetyFeatures}
                      onChange={(checked) => handleRiderAppChange('enableSafetyFeatures', checked)}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Save Ride History</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Keep record of all your rides</div>
                    </div>
                    <ToggleSwitch
                      checked={riderAppSettings.saveRideHistory}
                      onChange={(checked) => handleRiderAppChange('saveRideHistory', checked)}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Auto Request Rides</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Automatically request rides for saved locations</div>
                    </div>
                    <ToggleSwitch
                      checked={riderAppSettings.autoRequestRides}
                      onChange={(checked) => handleRiderAppChange('autoRequestRides', checked)}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Ride Sharing</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Allow shared rides with other passengers</div>
                    </div>
                    <ToggleSwitch
                      checked={riderAppSettings.enableRideSharing}
                      onChange={(checked) => handleRiderAppChange('enableRideSharing', checked)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Payment Settings Tab */}
        {activeTab === 'payment' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '32px'
              }}>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#1e293b',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <CreditCard size={20} color="#3b82f6" />
                  Payment Methods
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {Object.entries(paymentSettings).slice(0, 6).map(([key, value]) => (
                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b', textTransform: 'capitalize' }}>
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={value as boolean}
                        onChange={(checked) => handlePaymentChange(key, checked)}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Additional Payment Settings */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '32px'
              }}>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#1e293b',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <DollarSign size={20} color="#3b82f6" />
                  Payment Configuration
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Enable Digital Wallets</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Support for Apple Pay, Google Pay, etc.</div>
                    </div>
                    <ToggleSwitch
                      checked={paymentSettings.enableDigitalWallets}
                      onChange={(checked) => handlePaymentChange('enableDigitalWallets', checked)}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Auto-Pay Enabled</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Automatically charge the default payment method</div>
                    </div>
                    <ToggleSwitch
                      checked={paymentSettings.autoPayEnabled}
                      onChange={(checked) => handlePaymentChange('autoPayEnabled', checked)}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                      Receipt Delivery
                    </label>
                    <select
                      value={paymentSettings.receiptDelivery}
                      onChange={(e) => handlePaymentChange('receiptDelivery', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        backgroundColor: 'white'
                      }}
                    >
                      <option value="email">Email</option>
                      <option value="sms">SMS</option>
                      <option value="none">None</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                      Tax Calculation
                    </label>
                    <select
                      value={paymentSettings.taxCalculation}
                      onChange={(e) => handlePaymentChange('taxCalculation', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        backgroundColor: 'white'
                      }}
                    >
                      <option value="automatic">Automatic</option>
                      <option value="manual">Manual</option>
                      <option value="disabled">Disabled</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>International Payments</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Allow payments from foreign currencies</div>
                    </div>
                    <ToggleSwitch
                      checked={paymentSettings.internationalPayments}
                      onChange={(checked) => handlePaymentChange('internationalPayments', checked)}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Fraud Detection</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Enable real-time fraud monitoring</div>
                    </div>
                    <ToggleSwitch
                      checked={paymentSettings.fraudDetection}
                      onChange={(checked) => handlePaymentChange('fraudDetection', checked)}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                      Payment Retries
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="5"
                      value={paymentSettings.paymentRetries}
                      onChange={(e) => handlePaymentChange('paymentRetries', parseInt(e.target.value))}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px'
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '32px'
              }}>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#1e293b',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <Bell size={20} color="#3b82f6" />
                  Notification Settings
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {Object.entries(notificationSettings).map(([key, value]) => (
                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b', textTransform: 'capitalize' }}>
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                          {key.includes('Admin') ? 'Administrative notifications' :
                           key.includes('System') ? 'System maintenance alerts' :
                           key.includes('Payment') ? 'Payment failure notifications' :
                           'General platform notifications'}
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={value}
                        onChange={(checked) => handleNotificationChange(key, checked)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Security Settings Tab */}
        {activeTab === 'security' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '32px'
              }}>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#1e293b',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <Shield size={20} color="#3b82f6" />
                  Security Settings
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                        Session Timeout (minutes)
                      </label>
                      <input
                        type="number"
                        min="15"
                        max="480"
                        value={securitySettings.sessionTimeout}
                        onChange={(e) => handleSecurityChange('sessionTimeout', parseInt(e.target.value))}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                        Max Login Attempts
                      </label>
                      <input
                        type="number"
                        min="3"
                        max="10"
                        value={securitySettings.maxLoginAttempts}
                        onChange={(e) => handleSecurityChange('maxLoginAttempts', parseInt(e.target.value))}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Require Two-Factor Authentication</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Force all users to enable 2FA</div>
                    </div>
                    <ToggleSwitch
                      checked={securitySettings.requireTwoFactor}
                      onChange={(checked) => handleSecurityChange('requireTwoFactor', checked)}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Enable Audit Logging</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Log all administrative actions</div>
                    </div>
                    <ToggleSwitch
                      checked={securitySettings.enableAuditLogging}
                      onChange={(checked) => handleSecurityChange('enableAuditLogging', checked)}
                    />
                  </div>

                  {/* Add more security settings fields as needed */}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Map Settings Tab */}
        {activeTab === 'maps' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '32px'
              }}>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#1e293b',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <MapPin size={20} color="#3b82f6" />
                  Map Settings
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                        Default Map Type
                      </label>
                      <select
                        value={mapSettings.defaultMapType}
                        onChange={(e) => handleMapChange('defaultMapType', e.target.value)}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px',
                          backgroundColor: 'white'
                        }}
                      >
                        <option value="roadmap">Roadmap</option>
                        <option value="satellite">Satellite</option>
                        <option value="hybrid">Hybrid</option>
                        <option value="terrain">Terrain</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                        Update Interval (ms)
                      </label>
                      <input
                        type="number"
                        min="1000"
                        max="30000"
                        step="1000"
                        value={mapSettings.updateInterval}
                        onChange={(e) => handleMapChange('updateInterval', parseInt(e.target.value))}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Enable Traffic Layer</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Show real-time traffic information</div>
                    </div>
                    <ToggleSwitch
                      checked={mapSettings.enableTraffic}
                      onChange={(checked) => handleMapChange('enableTraffic', checked)}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>Show Driver Locations</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Display live driver positions on map</div>
                    </div>
                    <ToggleSwitch
                      checked={mapSettings.showDriverLocations}
                      onChange={(checked) => handleMapChange('showDriverLocations', checked)}
                    />
                  </div>

                  {/* Add more map settings fields as needed */}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Privacy Tab */}
        {activeTab === 'privacy' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '32px'
              }}>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#1e293b',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <User size={20} color="#3b82f6" />
                  Privacy Controls
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {Object.entries(privacySettings).slice(0, 6).map(([key, value]) => (
                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b', textTransform: 'capitalize' }}>
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={value as boolean}
                        onChange={(checked) => handlePrivacyChange(key, checked)}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Additional Privacy Settings */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '32px'
              }}>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#1e293b',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <Shield size={20} color="#3b82f6" />
                  Data Management
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {Object.entries(privacySettings).slice(6).map(([key, value]) => (
                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b', textTransform: 'capitalize' }}>
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={value as boolean}
                        onChange={(checked) => handlePrivacyChange(key, checked)}
                      />
                    </div>
                  ))}
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                      Profile Visibility
                    </label>
                    <select
                      value={privacySettings.profileVisibility}
                      onChange={(e) => handlePrivacyChange('profileVisibility', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        backgroundColor: 'white'
                      }}
                    >
                      <option value="everyone">Everyone</option>
                      <option value="drivers_only">Drivers Only</option>
                      <option value="no_one">No One</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                      Data Retention Policy
                    </label>
                    <select
                      value={privacySettings.dataRetention}
                      onChange={(e) => handlePrivacyChange('dataRetention', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        backgroundColor: 'white'
                      }}
                    >
                      <option value="1_year">1 Year</option>
                      <option value="2_years">2 Years</option>
                      <option value="5_years">5 Years</option>
                      <option value="indefinite">Indefinite</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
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
};

export default Settings;