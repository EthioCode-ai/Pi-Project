
import React, { useState, useEffect } from 'react';
import { Car, Plus, Edit, Trash2, Save, X } from 'lucide-react';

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
  isActive: boolean;
  sortOrder: number;
}

export default function VehicleClassManagement() {
  const [vehicleClasses, setVehicleClasses] = useState<VehicleClass[]>([]);
  const [selectedMarket, setSelectedMarket] = useState('global');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingClass, setEditingClass] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Default vehicle classes
  const defaultClasses: VehicleClass[] = [
    {
      id: 'economy',
      name: 'Economy',
      description: 'Compact cars • Budget-friendly',
      icon: '🚗',
      baseFare: 2.10,
      perMileRate: 1.15,
      perMinuteRate: 0.30,
      minimumFare: 4.00,
      capacity: 4,
      isActive: true,
      sortOrder: 1
    },
    {
      id: 'standard',
      name: 'Standard',
      description: 'Mid-size sedans • Comfortable',
      icon: '🚘',
      baseFare: 2.50,
      perMileRate: 1.25,
      perMinuteRate: 0.35,
      minimumFare: 5.00,
      capacity: 4,
      isActive: true,
      sortOrder: 2
    },
    {
      id: 'xl',
      name: 'XL',
      description: 'SUVs & minivans • Up to 6 passengers',
      icon: '🚙',
      baseFare: 3.50,
      perMileRate: 1.65,
      perMinuteRate: 0.45,
      minimumFare: 7.00,
      capacity: 6,
      isActive: true,
      sortOrder: 3
    },
    {
      id: 'premium',
      name: 'Premium',
      description: 'Luxury vehicles • Premium experience',
      icon: '🚕',
      baseFare: 4.50,
      perMileRate: 1.85,
      perMinuteRate: 0.55,
      minimumFare: 9.00,
      capacity: 4,
      isActive: true,
      sortOrder: 4
    }
  ];

  useEffect(() => {
    loadVehicleClasses();
  }, [selectedMarket]);

  const loadVehicleClasses = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/settings/vehicle-types');
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.vehicleTypes) {
          const formattedClasses = data.vehicleTypes.map((vt: any) => ({
            id: vt.id,
            name: vt.name,
            description: vt.description,
            icon: vt.icon,
            baseFare: vt.baseFare || 2.50,
            perMileRate: 1.25,
            perMinuteRate: 0.35,
            minimumFare: vt.baseFare ? vt.baseFare * 2 : 5.00,
            capacity: vt.capacity || 4,
            isActive: vt.enabled !== false,
            sortOrder: vt.sortOrder || 1
          }));
          setVehicleClasses(formattedClasses);
        } else {
          setVehicleClasses(defaultClasses);
        }
      } else {
        setVehicleClasses(defaultClasses);
      }
    } catch (error) {
      console.warn('Failed to load vehicle classes, using defaults:', error);
      setVehicleClasses(defaultClasses);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <div style={{ fontSize: '18px', color: '#6b7280' }}>Loading vehicle classes...</div>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <Car size={28} color="#3b82f6" />
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b', margin: 0 }}>
            Vehicle Classes & Pricing
          </h1>
        </div>
        <p style={{ color: '#64748b', fontSize: '16px', margin: 0 }}>
          Manage vehicle types, pricing, and market-specific rates
        </p>
      </div>

      {/* Market Selector and Actions */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px',
        padding: '20px',
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <label style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>
            Market:
          </label>
          <select
            value={selectedMarket}
            onChange={(e) => setSelectedMarket(e.target.value)}
            style={{
              padding: '8px 12px',
              border: '2px solid #e5e7eb',
              borderRadius: '6px',
              fontSize: '14px',
              backgroundColor: 'white',
              minWidth: '200px'
            }}
          >
            <option value="global">Global (Default)</option>
            <option value="bentonville">Bentonville, AR</option>
            <option value="rogers">Rogers, AR</option>
            <option value="fayetteville">Fayetteville, AR</option>
            <option value="springdale">Springdale, AR</option>
          </select>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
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

      {/* Vehicle Classes Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
        gap: '20px'
      }}>
        {vehicleClasses.map((vehicleClass) => (
          <div
            key={vehicleClass.id}
            style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              border: vehicleClass.isActive ? '2px solid #e5e7eb' : '2px solid #fca5a5'
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  fontSize: '32px',
                  width: '56px',
                  height: '56px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#f1f5f9',
                  borderRadius: '12px'
                }}>
                  {vehicleClass.icon}
                </div>
                <div>
                  <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b', margin: 0 }}>
                    {vehicleClass.name}
                  </h3>
                  <p style={{ color: '#64748b', fontSize: '14px', margin: '4px 0 0 0' }}>
                    {vehicleClass.description}
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => setEditingClass(vehicleClass.id)}
                  style={{
                    padding: '8px',
                    backgroundColor: '#f1f5f9',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                >
                  <Edit size={16} color="#64748b" />
                </button>
              </div>
            </div>

            {/* Pricing Info */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div style={{ padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', marginBottom: '4px' }}>
                  BASE FARE
                </div>
                <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>
                  ${vehicleClass.baseFare.toFixed(2)}
                </div>
              </div>
              <div style={{ padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', marginBottom: '4px' }}>
                  PER MILE
                </div>
                <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>
                  ${vehicleClass.perMileRate.toFixed(2)}
                </div>
              </div>
              <div style={{ padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', marginBottom: '4px' }}>
                  PER MINUTE
                </div>
                <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>
                  ${vehicleClass.perMinuteRate.toFixed(2)}
                </div>
              </div>
              <div style={{ padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', marginBottom: '4px' }}>
                  CAPACITY
                </div>
                <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>
                  {vehicleClass.capacity} seats
                </div>
              </div>
            </div>

            {/* Status */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: '600',
                backgroundColor: vehicleClass.isActive ? '#dcfce7' : '#fee2e2',
                color: vehicleClass.isActive ? '#166534' : '#dc2626'
              }}>
                {vehicleClass.isActive ? 'Active' : 'Inactive'}
              </div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>
                Market: {selectedMarket === 'global' ? 'Global Default' : selectedMarket}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Placeholder for Add Form */}
      {showAddForm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '12px',
            maxWidth: '500px',
            width: '90%'
          }}>
            <h3 style={{ margin: '0 0 16px 0' }}>Add New Vehicle Class</h3>
            <p style={{ color: '#64748b', marginBottom: '20px' }}>
              This feature will be available in Phase 2 after deployment.
            </p>
            <button
              onClick={() => setShowAddForm(false)}
              style={{
                padding: '8px 16px',
                backgroundColor: '#6b7280',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
