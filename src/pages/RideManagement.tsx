
import React, { useState } from 'react';
import { Search, Filter, Download, Eye } from 'lucide-react';

const RideManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRide, setSelectedRide] = useState<any>(null);
  const [showDetails, setShowDetails] = useState(false);

  const rides = [
    {
      id: '001',
      rider: 'John Doe',
      riderId: 'R001',
      driver: 'Sarah Wilson',
      driverId: 'D001',
      pickup: '123 Main St',
      dropoff: '456 Oak Ave',
      status: 'completed',
      fare: 24.50,
      date: '2024-01-15',
      time: '14:30',
      duration: '18 min',
      distance: '4.2 miles',
      rating: 4.8,
      tip: 4.50,
      paymentMethod: 'Credit Card',
      aiInsights: {
        routeOptimization: 'Efficient route taken',
        demandLevel: 'High',
        surgeMultiplier: 1.2,
        predictedDuration: '16 min',
        actualDuration: '18 min'
      },
      coordinates: {
        pickupLat: 40.7128,
        pickupLng: -74.0060,
        dropoffLat: 40.7589,
        dropoffLng: -73.9851
      }
    },
    {
      id: '002',
      rider: 'Jane Smith',
      riderId: 'R002',
      driver: 'Mike Rodriguez',
      driverId: 'D002',
      pickup: '789 Pine St',
      dropoff: '321 Elm St',
      status: 'completed',
      fare: 18.75,
      date: '2024-01-15',
      time: '13:45',
      duration: '22 min',
      distance: '3.8 miles',
      rating: 4.6,
      tip: 3.75,
      paymentMethod: 'PayPal',
      aiInsights: {
        routeOptimization: 'Optimal route',
        demandLevel: 'Medium',
        surgeMultiplier: 1.0,
        predictedDuration: '20 min',
        actualDuration: '22 min'
      },
      coordinates: {
        pickupLat: 40.7505,
        pickupLng: -73.9934,
        dropoffLat: 40.7282,
        dropoffLng: -73.7949
      }
    },
    {
      id: '003',
      rider: 'Bob Brown',
      riderId: 'R003',
      driver: 'Lisa Chen',
      driverId: 'D003',
      pickup: '555 Broadway',
      dropoff: '888 First Ave',
      status: 'cancelled',
      fare: 0,
      date: '2024-01-15',
      time: '12:15',
      duration: '--',
      distance: '5.2 miles',
      rating: null,
      tip: 0,
      paymentMethod: 'Credit Card',
      aiInsights: {
        routeOptimization: 'N/A',
        demandLevel: 'Low',
        surgeMultiplier: 1.0,
        predictedDuration: '25 min',
        actualDuration: null,
        cancellationReason: 'Driver unavailable'
      },
      coordinates: {
        pickupLat: 40.7505,
        pickupLng: -73.9934,
        dropoffLat: 40.7282,
        dropoffLng: -73.7949
      }
    },
    {
      id: '004',
      rider: 'Emily Davis',
      riderId: 'R004',
      driver: null,
      driverId: null,
      pickup: '200 Central Park West',
      dropoff: 'JFK Airport Terminal 4',
      status: 'pending',
      fare: 45.00,
      date: '2024-01-15',
      time: '15:20',
      duration: 'Finding driver...',
      distance: '18.5 miles',
      rating: null,
      tip: 0,
      paymentMethod: 'Apple Pay',
      aiInsights: {
        routeOptimization: 'Calculating...',
        demandLevel: 'High',
        surgeMultiplier: 1.5,
        predictedDuration: '45 min',
        actualDuration: null
      },
      coordinates: {
        pickupLat: 40.7829,
        pickupLng: -73.9654,
        dropoffLat: 40.6413,
        dropoffLng: -73.7781
      }
    },
    {
      id: '005',
      rider: 'Alex Johnson',
      riderId: 'R005',
      driver: 'Carlos Martinez',
      driverId: 'D004',
      pickup: '1 World Trade Center',
      dropoff: '350 Fifth Avenue',
      status: 'in_progress',
      fare: 16.25,
      date: '2024-01-15',
      time: '15:35',
      duration: '8 min elapsed',
      distance: '2.8 miles',
      rating: null,
      tip: 0,
      paymentMethod: 'Credit Card',
      aiInsights: {
        routeOptimization: 'Traffic detected, rerouting',
        demandLevel: 'Medium',
        surgeMultiplier: 1.1,
        predictedDuration: '15 min',
        actualDuration: null
      },
      coordinates: {
        pickupLat: 40.7127,
        pickupLng: -74.0134,
        dropoffLat: 40.7484,
        dropoffLng: -73.9857
      }
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#10b981';
      case 'cancelled': return '#ef4444';
      case 'in_progress': return '#3b82f6';
      default: return '#6b7280';
    }
  };

  return (
    <div>
      {/* Filters and Search */}
      <div style={{ 
        background: 'white', 
        padding: '24px', 
        borderRadius: '12px', 
        marginBottom: '24px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e2e8f0'
      }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search size={20} style={{ 
              position: 'absolute', 
              left: '12px', 
              top: '50%', 
              transform: 'translateY(-50%)',
              color: '#6b7280'
            }} />
            <input
              type="text"
              placeholder="Search rides, riders, or drivers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px 12px 44px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px'
              }}
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '12px 16px',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '14px',
              backgroundColor: 'white'
            }}
          >
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="in_progress">In Progress</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <button className="btn btn-secondary">
            <Filter size={16} />
            More Filters
          </button>

          <button className="btn btn-primary">
            <Download size={16} />
            Export
          </button>
        </div>
      </div>

      {/* Rides Table */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e2e8f0',
        overflow: 'hidden'
      }}>
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #e2e8f0',
          background: '#f8fafc'
        }}>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
            Recent Rides ({rides.length})
          </h3>
        </div>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: '14px' }}>
                  Ride ID
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: '14px' }}>
                  Rider
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: '14px' }}>
                  Driver
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: '14px' }}>
                  Route
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: '14px' }}>
                  Status
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: '14px' }}>
                  Fare
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: '14px' }}>
                  Date & Time
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: '14px' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {rides.map((ride) => (
                <tr key={ride.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '16px', fontWeight: 500, color: '#1e293b' }}>
                    #{ride.id}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ fontWeight: 500, color: '#1e293b' }}>{ride.rider}</div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ fontWeight: 500, color: '#1e293b' }}>{ride.driver}</div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ fontSize: '14px' }}>
                      <div style={{ marginBottom: '2px' }}>{ride.pickup}</div>
                      <div style={{ color: '#6b7280' }}>→ {ride.dropoff}</div>
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: 500,
                      color: 'white',
                      backgroundColor: getStatusColor(ride.status),
                      textTransform: 'capitalize'
                    }}>
                      {ride.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td style={{ padding: '16px', fontWeight: 600, color: '#1e293b' }}>
                    ${ride.fare.toFixed(2)}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ fontSize: '14px' }}>
                      <div>{ride.date}</div>
                      <div style={{ color: '#6b7280' }}>{ride.time}</div>
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <button 
                      style={{
                        padding: '6px 12px',
                        background: '#f3f4f6',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <Eye size={14} />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RideManagement;
import React from 'react';

const RideManagement: React.FC = () => {
  return (
    <div style={{ padding: '20px' }}>
      <h2>Ride Management</h2>
      <p>Monitor active rides, manage ride requests, and handle disputes.</p>
    </div>
  );
};

export default RideManagement;
