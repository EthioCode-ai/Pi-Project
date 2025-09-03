import React, { useState, useEffect } from 'react';
import { Car, Edit, Trash2, Plus, Save, X, DollarSign, Clock, MapPin, Globe } from 'lucide-react';
import { marketService, Market } from '../utils/marketService';

interface VehicleClass {
  id: string;
  name: string;
  description: string;
  icon: string;
  baseFare: number;
  perMileRate: number;
  perMinuteRate: number;
  minimumFare: number;
  capacity: number;
  features: string[];
  isActive: boolean;
  sortOrder: number;
  created: Date;
  updated: Date;
}

interface VehicleClassFormData {
  name: string;
  description: string;
  icon: string;
  baseFare: string;
  perMileRate: string;
  perMinuteRate: string;
  minimumFare: string;
  capacity: string;
  features: string;
  isActive: boolean;
}

export default function VehicleClassManagement() {
  const [vehicleClasses, setVehicleClasses] = useState<VehicleClass[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingClass, setEditingClass] = useState<VehicleClass | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [markets, setMarkets] = useState<Market[]>([]);
  const [selectedMarket, setSelectedMarket] = useState<string>('global');
  const [formData, setFormData] = useState<VehicleClassFormData>({
    name: '',
    description: '',
    icon: '🚗',
    baseFare: '',
    perMileRate: '',
    perMinuteRate: '',
    minimumFare: '',
    capacity: '',
    features: '',
    isActive: true
  });

  useEffect(() => {
    loadVehicleClasses();
    loadMarkets();
  }, []);

  useEffect(() => {
    loadVehicleClasses();
  }, [selectedMarket]);

  const loadMarkets = () => {
    const allMarkets = marketService.getAllMarkets();
    setMarkets(allMarkets);
  };

  const loadVehicleClasses = async () => {
    try {
      const url = selectedMarket === 'global' 
        ? '/api/admin/vehicle-classes'
        : `/api/admin/vehicle-classes?market=${selectedMarket}`;

      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setVehicleClasses(data.vehicleClasses || []);
      }
    } catch (error) {
      console.error('Error loading vehicle classes:', error);
      // Load demo data if API fails
      setVehicleClasses([
        {
          id: 'economy',
          name: 'Economy',
          description: 'Compact cars • Budget-friendly',
          icon: '🚗',
          baseFare: 2.10,
          perMileRate: 1.15,
          perMinuteRate: 0.30,
          minimumFare: 5.00,
          capacity: 4,
          features: ['Standard seats', 'Economy pricing', 'Compact vehicles'],
          isActive: true,
          sortOrder: 1,
          created: new Date(),
          updated: new Date()
        },
        {
          id: 'standard',
          name: 'Standard',
          description: 'Mid-size sedans • Comfortable',
          icon: '🚘',
          baseFare: 2.50,
          perMileRate: 1.25,
          perMinuteRate: 0.35,
          minimumFare: 6.00,
          capacity: 4,
          features: ['Comfortable seats', 'Mid-size vehicles', 'Standard pricing'],
          isActive: true,
          sortOrder: 2,
          created: new Date(),
          updated: new Date()
        },
        {
          id: 'xl',
          name: 'XL',
          description: 'SUVs & minivans • Up to 6 passengers',
          icon: '🚙',
          baseFare: 3.50,
          perMileRate: 1.65,
          perMinuteRate: 0.45,
          minimumFare: 8.00,
          capacity: 6,
          features: ['Extra space', 'Up to 6 passengers', 'SUVs and minivans'],
          isActive: true,
          sortOrder: 3,
          created: new Date(),
          updated: new Date()
        },
        {
          id: 'premium',
          name: 'Premium',
          description: 'Luxury vehicles • Premium experience',
          icon: '🚕',
          baseFare: 4.50,
          perMileRate: 1.85,
          perMinuteRate: 0.55,
          minimumFare: 10.00,
          capacity: 4,
          features: ['Luxury vehicles', 'Premium service', 'High-end cars'],
          isActive: true,
          sortOrder: 4,
          created: new Date(),
          updated: new Date()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      icon: '🚗',
      baseFare: '',
      perMileRate: '',
      perMinuteRate: '',
      minimumFare: '',
      capacity: '',
      features: '',
      isActive: true
    });
  };

  const startEdit = (vehicleClass: VehicleClass) => {
    setEditingClass(vehicleClass);
    setFormData({
      name: vehicleClass.name,
      description: vehicleClass.description,
      icon: vehicleClass.icon,
      baseFare: vehicleClass.baseFare.toString(),
      perMileRate: vehicleClass.perMileRate.toString(),
      perMinuteRate: vehicleClass.perMinuteRate.toString(),
      minimumFare: vehicleClass.minimumFare.toString(),
      capacity: vehicleClass.capacity.toString(),
      features: vehicleClass.features.join(', '),
      isActive: vehicleClass.isActive
    });
    setShowAddForm(true);
  };

  const cancelEdit = () => {
    setEditingClass(null);
    setShowAddForm(false);
    resetForm();
  };

  const saveVehicleClass = async () => {
    try {
      const vehicleClassData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        icon: formData.icon,
        baseFare: parseFloat(formData.baseFare),
        perMileRate: parseFloat(formData.perMileRate),
        perMinuteRate: parseFloat(formData.perMinuteRate),
        minimumFare: parseFloat(formData.minimumFare),
        capacity: parseInt(formData.capacity),
        features: formData.features.split(',').map(f => f.trim()).filter(f => f),
        isActive: formData.isActive
      };

      // Validation
      if (!vehicleClassData.name || !vehicleClassData.description) {
        alert('Please fill in all required fields');
        return;
      }

      if (isNaN(vehicleClassData.baseFare) || vehicleClassData.baseFare < 0) {
        alert('Please enter a valid base fare');
        return;
      }

      if (isNaN(vehicleClassData.perMileRate) || vehicleClassData.perMileRate < 0) {
        alert('Please enter a valid per-mile rate');
        return;
      }

      if (isNaN(vehicleClassData.perMinuteRate) || vehicleClassData.perMinuteRate < 0) {
        alert('Please enter a valid per-minute rate');
        return;
      }

      const payload = {
        ...vehicleClassData,
        marketId: selectedMarket === 'global' ? null : selectedMarket
      };

      const url = editingClass 
        ? `/api/admin/vehicle-classes/${editingClass.id}`
        : '/api/admin/vehicle-classes';

      const method = editingClass ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        await loadVehicleClasses();
        cancelEdit();
        alert(editingClass ? 'Vehicle class updated successfully!' : 'Vehicle class created successfully!');
      } else {
        const error = await response.json();
        alert(`Error: ${error.message || 'Failed to save vehicle class'}`);
      }
    } catch (error) {
      console.error('Error saving vehicle class:', error);
      alert('Error saving vehicle class. Please try again.');
    }
  };

  const deleteVehicleClass = async (id: string) => {
    if (!confirm('Are you sure you want to delete this vehicle class? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/vehicle-classes/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        await loadVehicleClasses();
        alert('Vehicle class deleted successfully!');
      } else {
        const error = await response.json();
        alert(`Error: ${error.message || 'Failed to delete vehicle class'}`);
      }
    } catch (error) {
      console.error('Error deleting vehicle class:', error);
      alert('Error deleting vehicle class. Please try again.');
    }
  };

  const iconOptions = ['🚗', '🚘', '🚙', '🚕', '🚐', '🏎️', '🚓', '🚑', '🚒', '🚜', '🛻', '🚛'];

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <div>Loading vehicle classes...</div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b', margin: 0 }}>
            Vehicle Class Management
          </h1>
          <p style={{ color: '#64748b', margin: '8px 0 0 0' }}>
            Configure vehicle types, pricing, and features
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Globe size={16} color="#64748b" />
            <label style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>
              Market:
            </label>
            <select
              value={selectedMarket}
              onChange={(e) => setSelectedMarket(e.target.value)}
              style={{
                padding: '8px 12px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: '600',
                backgroundColor: 'white',
                color: '#374151',
                minWidth: '160px'
              }}
            >
              <option value="global">🌍 Global (Default)</option>
              {markets.map(market => (
                <option key={market.id} value={market.id}>
                  {market.name}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={() => {
              resetForm();
              setShowAddForm(true);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 20px',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            <Plus size={16} />
            Add Vehicle Class
          </button>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showAddForm && (
        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          marginBottom: '30px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '600', margin: 0 }}>
              {editingClass ? 'Edit Vehicle Class' : 'Add New Vehicle Class'}
              {selectedMarket !== 'global' && (
                <span style={{ fontSize: '14px', fontWeight: '400', color: '#64748b', marginLeft: '8px' }}>
                  for {markets.find(m => m.id === selectedMarket)?.name}
                </span>
              )}
            </h2>
            <button
              onClick={cancelEdit}
              style={{
                padding: '6px',
                backgroundColor: '#f1f5f9',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              <X size={16} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px' }}>
                Vehicle Class Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Economy, Standard, Premium"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px' }}>
                Description *
              </label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="e.g., Compact cars • Budget-friendly"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px' }}>
                Icon
              </label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {iconOptions.map(icon => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, icon }))}
                    style={{
                      padding: '8px',
                      fontSize: '20px',
                      backgroundColor: formData.icon === icon ? '#eff6ff' : '#f8fafc',
                      border: `2px solid ${formData.icon === icon ? '#3b82f6' : '#e2e8f0'}`,
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px' }}>
                Base Fare ($) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.baseFare}
                onChange={(e) => setFormData(prev => ({ ...prev, baseFare: e.target.value }))}
                placeholder="2.50"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px' }}>
                Per Mile Rate ($) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.perMileRate}
                onChange={(e) => setFormData(prev => ({ ...prev, perMileRate: e.target.value }))}
                placeholder="1.25"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px' }}>
                Per Minute Rate ($) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.perMinuteRate}
                onChange={(e) => setFormData(prev => ({ ...prev, perMinuteRate: e.target.value }))}
                placeholder="0.35"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px' }}>
                Minimum Fare ($) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.minimumFare}
                onChange={(e) => setFormData(prev => ({ ...prev, minimumFare: e.target.value }))}
                placeholder="5.00"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px' }}>
                Passenger Capacity *
              </label>
              <input
                type="number"
                min="1"
                max="12"
                value={formData.capacity}
                onChange={(e) => setFormData(prev => ({ ...prev, capacity: e.target.value }))}
                placeholder="4"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px' }}>
                Features (comma-separated)
              </label>
              <input
                type="text"
                value={formData.features}
                onChange={(e) => setFormData(prev => ({ ...prev, features: e.target.value }))}
                placeholder="Standard seats, Economy pricing, Compact vehicles"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '600' }}>
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                />
                Active (available for booking)
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button
              onClick={saveVehicleClass}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '10px 20px',
                backgroundColor: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              <Save size={16} />
              {editingClass ? 'Update' : 'Create'} Vehicle Class
            </button>
            <button
              onClick={cancelEdit}
              style={{
                padding: '10px 20px',
                backgroundColor: '#f1f5f9',
                color: '#64748b',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Vehicle Classes List */}
      <div style={{ display: 'grid', gap: '16px' }}>
        {vehicleClasses.map((vehicleClass) => (
          <div
            key={vehicleClass.id}
            style={{
              backgroundColor: 'white',
              padding: '20px',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', gap: '16px', flex: 1 }}>
                <div style={{
                  fontSize: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '60px',
                  height: '60px',
                  backgroundColor: '#f8fafc',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0'
                }}>
                  {vehicleClass.icon}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <h3 style={{ fontSize: '20px', fontWeight: '600', margin: 0 }}>
                      {vehicleClass.name}
                    </h3>
                    {selectedMarket !== 'global' && (
                      <span style={{
                        padding: '2px 8px',
                        backgroundColor: '#eff6ff',
                        color: '#1d4ed8',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}>
                        <Globe size={12} />
                        {markets.find(m => m.id === selectedMarket)?.name}
                      </span>
                    )}
                    {!vehicleClass.isActive && (
                      <span style={{
                        padding: '2px 8px',
                        backgroundColor: '#fef2f2',
                        color: '#dc2626',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: '600'
                      }}>
                        Inactive
                      </span>
                    )}
                  </div>
                  <p style={{ color: '#64748b', margin: '0 0 12px 0' }}>
                    {vehicleClass.description}
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <DollarSign size={14} color="#3b82f6" />
                      <span style={{ fontSize: '14px', fontWeight: '600' }}>
                        Base: ${vehicleClass.baseFare.toFixed(2)}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MapPin size={14} color="#10b981" />
                      <span style={{ fontSize: '14px', fontWeight: '600' }}>
                        Per Mile: ${vehicleClass.perMileRate.toFixed(2)}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Clock size={14} color="#f59e0b" />
                      <span style={{ fontSize: '14px', fontWeight: '600' }}>
                        Per Min: ${vehicleClass.perMinuteRate.toFixed(2)}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Car size={14} color="#8b5cf6" />
                      <span style={{ fontSize: '14px', fontWeight: '600' }}>
                        Capacity: {vehicleClass.capacity} passengers
                      </span>
                    </div>
                  </div>

                  {vehicleClass.features.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {vehicleClass.features.map((feature, index) => (
                        <span
                          key={index}
                          style={{
                            padding: '2px 8px',
                            backgroundColor: '#eff6ff',
                            color: '#1d4ed8',
                            borderRadius: '4px',
                            fontSize: '12px'
                          }}
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => startEdit(vehicleClass)}
                  style={{
                    padding: '8px',
                    backgroundColor: '#eff6ff',
                    border: '1px solid #3b82f6',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    color: '#3b82f6'
                  }}
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={() => deleteVehicleClass(vehicleClass.id)}
                  style={{
                    padding: '8px',
                    backgroundColor: '#fef2f2',
                    border: '1px solid #ef4444',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    color: '#ef4444'
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {vehicleClasses.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          backgroundColor: 'white',
          borderRadius: '12px',
          border: '1px solid #e2e8f0'
        }}>
          <Car size={48} color="#9ca3af" style={{ margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#374151', margin: '0 0 8px 0' }}>
            No Vehicle Classes Found
          </h3>
          <p style={{ color: '#6b7280', margin: '0 0 20px 0' }}>
            Create your first vehicle class to start managing pricing and features.
          </p>
          <button
            onClick={() => {
              resetForm();
              setShowAddForm(true);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 20px',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            <Plus size={16} />
            Add Your First Vehicle Class
          </button>
        </div>
      )}
    </div>
  );
}