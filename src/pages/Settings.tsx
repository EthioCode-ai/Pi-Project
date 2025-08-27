import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  Bell, 
  Shield, 
  MapPin,
  DollarSign,
  Users,
  Car,
  Smartphone,
  Globe,
  Mail,
  Save,
  Eye,
  EyeOff
} from 'lucide-react';

const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [settings, setSettings] = useState({
    companyName: 'RideFlow',
    email: 'admin@rideflow.com',
    phone: '+1 (555) 123-4567',
    address: '123 Business Ave, Suite 100',
    city: 'San Francisco',
    country: 'United States',
    timezone: 'PST',
    currency: 'USD',
    // Vehicle-specific base fares
    baseFareEconomy: '2.10',
    baseFareStandard: '2.50',
    baseFareXL: '3.50',
    baseFarePremium: '4.50',
    perMileFare: '1.25',
    perMinuteFare: '0.35',
    surgePricing: true,
    maxSurgeMultiplier: '3.0',
    driverCommission: '20',
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    maintenanceMode: false,
    allowCashPayments: true,
    requireDriverLicense: true,
    backgroundCheckRequired: true,
    vehicleInspection: true
  });

  const [vehicleTypes, setVehicleTypes] = useState([
    { id: 'economy', name: 'Economy', description: 'Compact cars', icon: '🚗', baseFare: '2.10', capacity: 4, enabled: true },
    { id: 'standard', name: 'Standard', description: 'Mid-size sedans', icon: '🚙', baseFare: '2.50', capacity: 4, enabled: true },
    { id: 'xl', name: 'XL', description: 'SUVs & minivans', icon: '🚐', baseFare: '3.50', capacity: 6, enabled: true },
    { id: 'premium', name: 'Premium', description: 'Luxury vehicles', icon: '🏎️', baseFare: '4.50', capacity: 4, enabled: true }
  ]);

  const [newVehicleType, setNewVehicleType] = useState({
    name: '',
    description: '',
    icon: '🚗',
    baseFare: '2.50',
    capacity: 4,
    enabled: true
  });

  const [showAddVehicleForm, setShowAddVehicleForm] = useState(false);

  // Load current pricing settings on component mount
  useEffect(() => {
    loadPricingSettings();
  }, []);

  const loadPricingSettings = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/settings/pricing');
      const data = await response.json();

      if (data.success && data.settings) {
        setSettings(prev => ({
          ...prev,
          baseFareEconomy: data.settings.baseFareEconomy?.toString() || prev.baseFareEconomy,
          baseFareStandard: data.settings.baseFareStandard?.toString() || prev.baseFareStandard,
          baseFareXL: data.settings.baseFareXL?.toString() || prev.baseFareXL,
          baseFarePremium: data.settings.baseFarePremium?.toString() || prev.baseFarePremium,
          perMileFare: data.settings.perMileFare.toString(),
          perMinuteFare: data.settings.perMinuteFare.toString(),
          surgePricing: data.settings.surgePricing,
          maxSurgeMultiplier: data.settings.maxSurgeMultiplier.toString(),
          driverCommission: data.settings.driverCommission.toString()
        }));

        // Update vehicle types with current pricing
        setVehicleTypes(prev => prev.map(vehicle => ({
          ...vehicle,
          baseFare: vehicle.id === 'economy' ? data.settings.baseFareEconomy?.toString() || vehicle.baseFare :
                   vehicle.id === 'standard' ? data.settings.baseFareStandard?.toString() || vehicle.baseFare :
                   vehicle.id === 'xl' ? data.settings.baseFareXL?.toString() || vehicle.baseFare :
                   vehicle.id === 'premium' ? data.settings.baseFarePremium?.toString() || vehicle.baseFare :
                   vehicle.baseFare
        })));

        console.log('📊 Loaded pricing settings:', data.settings);
      }
    } catch (error) {
      console.error('Failed to load pricing settings:', error);
      showNotification('❌ Failed to load current pricing settings', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const addVehicleType = () => {
    if (!newVehicleType.name.trim() || !newVehicleType.description.trim()) {
      showNotification('❌ Please fill in all required fields', 'error');
      return;
    }

    const id = newVehicleType.name.toLowerCase().replace(/\s+/g, '');
    const newVehicle = {
      ...newVehicleType,
      id
    };

    setVehicleTypes(prev => [...prev, newVehicle]);
    setNewVehicleType({
      name: '',
      description: '',
      icon: '🚗',
      baseFare: '2.50',
      capacity: 4,
      enabled: true
    });
    setShowAddVehicleForm(false);
    showNotification(`✅ Added ${newVehicleType.name} vehicle type`, 'success');
  };

  const updateVehicleType = (id: string, updates: any) => {
    setVehicleTypes(prev => prev.map(vehicle => 
      vehicle.id === id ? { ...vehicle, ...updates } : vehicle
    ));
  };

  const deleteVehicleType = (id: string) => {
    if (vehicleTypes.length <= 1) {
      showNotification('❌ Cannot delete the last vehicle type', 'error');
      return;
    }

    const vehicleName = vehicleTypes.find(v => v.id === id)?.name;
    if (window.confirm(`Are you sure you want to delete ${vehicleName}?`)) {
      setVehicleTypes(prev => prev.filter(vehicle => vehicle.id !== id));
      showNotification(`✅ Deleted ${vehicleName} vehicle type`, 'success');
    }
  };

  const savePricingSettings = async () => {
    setIsSaving(true);
    try {
      const pricingData = {
        baseFareEconomy: parseFloat(settings.baseFareEconomy),
        baseFareStandard: parseFloat(settings.baseFareStandard),
        baseFareXL: parseFloat(settings.baseFareXL),
        baseFarePremium: parseFloat(settings.baseFarePremium),
        perMileFare: parseFloat(settings.perMileFare),
        perMinuteFare: parseFloat(settings.perMinuteFare),
        surgePricing: settings.surgePricing,
        maxSurgeMultiplier: parseFloat(settings.maxSurgeMultiplier),
        driverCommission: parseInt(settings.driverCommission)
      };

      const response = await fetch('/api/settings/pricing', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(pricingData)
      });

      const data = await response.json();

      if (data.success) {
        setLastSaved(new Date().toLocaleTimeString());
        showNotification('✅ Pricing settings saved successfully!', 'success');
        console.log('💾 Saved pricing settings:', data.settings);
      } else {
        throw new Error(data.error || 'Failed to save settings');
      }
    } catch (error) {
      console.error('Failed to save pricing settings:', error);
      showNotification(`❌ Failed to save: ${error.message}`, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const showNotification = (message: string, type: 'success' | 'error' | 'info') => {
    // Create notification element
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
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

    document.body.appendChild(notification);

    // Remove after 4 seconds
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease-in';
      setTimeout(() => notification.remove(), 300);
    }, 4000);
  };

  const tabs = [
    { id: 'general', name: 'General', icon: SettingsIcon },
    { id: 'pricing', name: 'Pricing', icon: DollarSign },
    { id: 'vehicles', name: 'Vehicle Types', icon: Car },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'drivers', name: 'Driver Settings', icon: Users },
    { id: 'security', name: 'Security', icon: Shield }
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b', margin: '0 0 8px 0' }}>
          Settings
        </h2>
        <p style={{ fontSize: '16px', color: '#64748b', margin: 0 }}>
          Configure your platform settings and preferences
        </p>

        {/* Success/Error Message - This message state is not used by the new notification system */}
        {/* It might be a remnant or intended for a different type of feedback */}
      </div>

      {isLoading && (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '400px',
          fontSize: '16px',
          color: '#64748b'
        }}>
          Loading settings...
        </div>
      )}

      {!isLoading && (

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '32px' }}>
        {/* Sidebar */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '8px',
          height: 'fit-content'
        }}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: activeTab === tab.id ? '#eff6ff' : 'transparent',
                  color: activeTab === tab.id ? '#3b82f6' : '#64748b',
                  fontSize: '14px',
                  fontWeight: activeTab === tab.id ? '600' : '500',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s ease',
                  marginBottom: '4px'
                }}
                onMouseEnter={(e) => {
                  if (activeTab !== tab.id) {
                    e.currentTarget.style.backgroundColor = '#f8fafc';
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeTab !== tab.id) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <Icon size={18} />
                {tab.name}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '32px'
        }}>
          {activeTab === 'general' && (
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b', marginBottom: '24px' }}>
                General Settings
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={settings.companyName}
                    onChange={(e) => handleInputChange('companyName', e.target.value)}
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
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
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
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={settings.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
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
                    City
                  </label>
                  <input
                    type="text"
                    value={settings.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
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

              <div style={{ marginBottom: '32px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                  Business Address
                </label>
                <textarea
                  value={settings.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '14px',
                    resize: 'vertical'
                  }}
                />
              </div>
            </div>
          )}

          {activeTab === 'vehicles' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b', margin: 0 }}>
                  Vehicle Types
                </h3>
                <button
                  onClick={() => setShowAddVehicleForm(!showAddVehicleForm)}
                  style={{
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 16px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  {showAddVehicleForm ? '✕ Cancel' : '+ Add Vehicle Type'}
                </button>
              </div>

              {showAddVehicleForm && (
                <div style={{ backgroundColor: '#f8fafc', borderRadius: '12px', padding: '20px', marginBottom: '24px', border: '2px solid #e2e8f0' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b', marginBottom: '16px' }}>Add New Vehicle Type</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                        Vehicle Name *
                      </label>
                      <input
                        type="text"
                        value={newVehicleType.name}
                        onChange={(e) => setNewVehicleType(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="e.g., Premium Plus"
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
                        Description *
                      </label>
                      <input
                        type="text"
                        value={newVehicleType.description}
                        onChange={(e) => setNewVehicleType(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="e.g., High-end luxury vehicles"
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
                        Icon
                      </label>
                      <select
                        value={newVehicleType.icon}
                        onChange={(e) => setNewVehicleType(prev => ({ ...prev, icon: e.target.value }))}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px'
                        }}
                      >
                        <option value="🚗">🚗 Car</option>
                        <option value="🚙">🚙 SUV</option>
                        <option value="🚐">🚐 Van</option>
                        <option value="🏎️">🏎️ Sports Car</option>
                        <option value="🚕">🚕 Taxi</option>
                        <option value="🚌">🚌 Bus</option>
                        <option value="🛻">🛻 Truck</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                        Base Fare ($)
                      </label>
                      <input
                        type="number"
                        value={newVehicleType.baseFare}
                        onChange={(e) => setNewVehicleType(prev => ({ ...prev, baseFare: e.target.value }))}
                        step="0.25"
                        min="0"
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
                        Passenger Capacity
                      </label>
                      <input
                        type="number"
                        value={newVehicleType.capacity}
                        onChange={(e) => setNewVehicleType(prev => ({ ...prev, capacity: parseInt(e.target.value) }))}
                        min="1"
                        max="20"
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
                  <button
                    onClick={addVehicleType}
                    style={{
                      backgroundColor: '#10b981',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '12px 20px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    ✅ Add Vehicle Type
                  </button>
                </div>
              )}

              <div style={{ display: 'grid', gap: '16px' }}>
                {vehicleTypes.map((vehicle) => (
                  <div
                    key={vehicle.id}
                    style={{
                      backgroundColor: 'white',
                      borderRadius: '12px',
                      padding: '20px',
                      border: `2px solid ${vehicle.enabled ? '#e2e8f0' : '#fbbf24'}`,
                      opacity: vehicle.enabled ? 1 : 0.7
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ fontSize: '32px' }}>{vehicle.icon}</div>
                        <div>
                          <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>
                            {vehicle.name}
                          </div>
                          <div style={{ fontSize: '14px', color: '#6b7280' }}>
                            {vehicle.description} • {vehicle.capacity} passengers
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={vehicle.enabled}
                            onChange={(e) => updateVehicleType(vehicle.id, { enabled: e.target.checked })}
                            style={{ width: '16px', height: '16px' }}
                          />
                          <span style={{ fontSize: '14px', color: '#6b7280' }}>Enabled</span>
                        </label>
                        {vehicleTypes.length > 1 && (
                          <button
                            onClick={() => deleteVehicleType(vehicle.id)}
                            style={{
                              backgroundColor: '#ef4444',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              padding: '6px 10px',
                              fontSize: '12px',
                              fontWeight: '600',
                              cursor: 'pointer'
                            }}
                          >
                            🗑️ Delete
                          </button>
                        )}
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                          Base Fare ($)
                        </label>
                        <input
                          type="number"
                          value={vehicle.baseFare}
                          onChange={(e) => updateVehicleType(vehicle.id, { baseFare: e.target.value })}
                          step="0.25"
                          style={{
                            width: '100%',
                            padding: '10px',
                            border: '1px solid #e2e8f0',
                            borderRadius: '8px',
                            fontSize: '14px'
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                          Capacity
                        </label>
                        <input
                          type="number"
                          value={vehicle.capacity}
                          onChange={(e) => updateVehicleType(vehicle.id, { capacity: parseInt(e.target.value) })}
                          min="1"
                          max="20"
                          style={{
                            width: '100%',
                            padding: '10px',
                            border: '1px solid #e2e8f0',
                            borderRadius: '8px',
                            fontSize: '14px'
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                          Icon
                        </label>
                        <select
                          value={vehicle.icon}
                          onChange={(e) => updateVehicleType(vehicle.id, { icon: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '10px',
                            border: '1px solid #e2e8f0',
                            borderRadius: '8px',
                            fontSize: '14px'
                          }}
                        >
                          <option value="🚗">🚗 Car</option>
                          <option value="🚙">🚙 SUV</option>
                          <option value="🚐">🚐 Van</option>
                          <option value="🏎️">🏎️ Sports Car</option>
                          <option value="🚕">🚕 Taxi</option>
                          <option value="🚌">🚌 Bus</option>
                          <option value="🛻">🛻 Truck</option>
                        </select>
                      </div>
                    </div>
                    {!vehicle.enabled && (
                      <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#fef3c7', borderRadius: '8px', border: '2px solid #fbbf24' }}>
                        <div style={{ fontSize: '14px', color: '#92400e', fontWeight: '600' }}>
                          ⚠️ This vehicle type is disabled and won't be available for booking
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'pricing' && (
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b', marginBottom: '24px' }}>
                Pricing Configuration
              </h3>

              <div style={{ marginBottom: '32px' }}>
                <h4 style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b', marginBottom: '16px' }}>
                  Base Fare by Vehicle Type
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                      Economy Base Fare ($)
                    </label>
                    <input
                      type="number"
                      value={settings.baseFareEconomy}
                      onChange={(e) => handleInputChange('baseFareEconomy', e.target.value)}
                      step="0.25"
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px'
                      }}
                    />
                    <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
                      Most affordable option
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                      Standard Base Fare ($)
                    </label>
                    <input
                      type="number"
                      value={settings.baseFareStandard}
                      onChange={(e) => handleInputChange('baseFareStandard', e.target.value)}
                      step="0.25"
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px'
                      }}
                    />
                    <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
                      Regular service
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                      XL Base Fare ($)
                    </label>
                    <input
                      type="number"
                      value={settings.baseFareXL}
                      onChange={(e) => handleInputChange('baseFareXL', e.target.value)}
                      step="0.25"
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px'
                      }}
                    />
                    <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
                      Larger vehicles, up to 6 passengers
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                      Premium Base Fare ($)
                    </label>
                    <input
                      type="number"
                      value={settings.baseFarePremium}
                      onChange={(e) => handleInputChange('baseFarePremium', e.target.value)}
                      step="0.25"
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px'
                      }}
                    />
                    <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
                      Luxury vehicles and professional service
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                    Per Mile Rate ($)
                  </label>
                  <input
                    type="number"
                    value={settings.perMileFare}
                    onChange={(e) => handleInputChange('perMileFare', e.target.value)}
                    step="0.05"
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
                    value={settings.perMinuteFare}
                    onChange={(e) => handleInputChange('perMinuteFare', e.target.value)}
                    step="0.05"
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
                    value={settings.driverCommission}
                    onChange={(e) => handleInputChange('driverCommission', e.target.value)}
                    min="0"
                    max="100"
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

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={settings.surgePricing}
                    onChange={(e) => handleInputChange('surgePricing', e.target.checked)}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <span style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                    Enable Surge Pricing
                  </span>
                </label>
              </div>

              {settings.surgePricing && (
                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                    Maximum Surge Multiplier
                  </label>
                  <input
                    type="number"
                    value={settings.maxSurgeMultiplier}
                    onChange={(e) => handleInputChange('maxSurgeMultiplier', e.target.value)}
                    step="0.1"
                    min="1"
                    max="10"
                    style={{
                      width: '200px',
                      padding: '12px',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '14px'
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === 'notifications' && (
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b', marginBottom: '24px' }}>
                Notification Preferences
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={settings.emailNotifications}
                    onChange={(e) => handleInputChange('emailNotifications', e.target.checked)}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <Mail size={20} color="#64748b" />
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                      Email Notifications
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      Receive updates via email about rides, drivers, and system alerts
                    </div>
                  </div>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={settings.pushNotifications}
                    onChange={(e) => handleInputChange('pushNotifications', e.target.checked)}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <Smartphone size={20} color="#64748b" />
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                      Push Notifications
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      Get instant browser notifications for urgent matters
                    </div>
                  </div>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={settings.smsNotifications}
                    onChange={(e) => handleInputChange('smsNotifications', e.target.checked)}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <Bell size={20} color="#64748b" />
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                      SMS Notifications
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      Send text messages for critical system alerts
                    </div>
                  </div>
                </label>
              </div>
            </div>
          )}

          {activeTab === 'drivers' && (
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b', marginBottom: '24px' }}>
                Driver Requirements
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={settings.requireDriverLicense}
                    onChange={(e) => handleInputChange('requireDriverLicense', e.target.checked)}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                      Valid Driver's License Required
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      All drivers must provide a valid driver's license
                    </div>
                  </div>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={settings.backgroundCheckRequired}
                    onChange={(e) => handleInputChange('backgroundCheckRequired', e.target.checked)}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                      Background Check Required
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      Conduct background checks for all new drivers
                    </div>
                  </div>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={settings.vehicleInspection}
                    onChange={(e) => handleInputChange('vehicleInspection', e.target.checked)}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                      Vehicle Inspection Required
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      Require annual vehicle safety inspections
                    </div>
                  </div>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={settings.allowCashPayments}
                    onChange={(e) => handleInputChange('allowCashPayments', e.target.checked)}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                      Allow Cash Payments
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      Enable drivers to accept cash payments from riders
                    </div>
                  </div>
                </label>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b', marginBottom: '24px' }}>
                Security Settings
              </h3>

              <div style={{ marginBottom: '32px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', marginBottom: '16px' }}>
                  <input
                    type="checkbox"
                    checked={settings.maintenanceMode}
                    onChange={(e) => handleInputChange('maintenanceMode', e.target.checked)}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                      Maintenance Mode
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      Temporarily disable the platform for maintenance
                    </div>
                  </div>
                </label>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                  Admin Password
                </label>
                <div style={{ position: 'relative', width: '300px' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter new password"
                    style={{
                      width: '100%',
                      padding: '12px 40px 12px 12px',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '14px'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '4px'
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Save Button */}
          <div style={{ 
            borderTop: '1px solid #e2e8f0', 
            paddingTop: '24px', 
            marginTop: '32px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ fontSize: '14px', color: '#6b7280' }}>
              {isLoading && '🔄 Loading current settings...'}
              {lastSaved && !isLoading && !isSaving && `✅ Last saved: ${lastSaved}`}
              {isSaving && '💾 Saving changes...'}
            </div>
            <button 
              onClick={() => {
                if (activeTab === 'pricing') {
                  savePricingSettings();
                } else {
                  showNotification('💾 Settings saved locally!', 'success');
                }
              }}
              disabled={isSaving || isLoading}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: isSaving || isLoading ? '#9ca3af' : '#3b82f6',
                color: 'white',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: isSaving || isLoading ? 'not-allowed' : 'pointer',
                opacity: isSaving || isLoading ? 0.7 : 1
              }}
            >
              <Save size={16} />
              {isSaving ? 'Saving...' : isLoading ? 'Loading...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
      )}
    </div>
  );
};

export default SettingsPage;