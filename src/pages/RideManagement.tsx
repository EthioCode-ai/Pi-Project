
import React, { useState } from 'react';
import { Search, Filter, Download, Eye } from 'lucide-react';

const RideManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const rides = [
    {
      id: '001',
      rider: 'John Doe',
      driver: 'Sarah Wilson',
      pickup: '123 Main St',
      dropoff: '456 Oak Ave',
      status: 'completed',
      fare: 24.50,
      date: '2024-01-15',
      time: '14:30',
      duration: '18 min'
    },
    {
      id: '002',
      rider: 'Jane Smith',
      driver: 'Mike Johnson',
      pickup: '789 Pine St',
      dropoff: '321 Elm St',
      status: 'completed',
      fare: 18.75,
      date: '2024-01-15',
      time: '13:45',
      duration: '22 min'
    },
    {
      id: '003',
      rider: 'Bob Brown',
      driver: 'Lisa Chen',
      pickup: '555 Broadway',
      dropoff: '888 First Ave',
      status: 'cancelled',
      fare: 0,
      date: '2024-01-15',
      time: '12:15',
      duration: '--'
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
