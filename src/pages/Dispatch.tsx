
import React, { useState } from 'react';
import { MapPin, Navigation, Clock, User, Phone } from 'lucide-react';

const Dispatch: React.FC = () => {
  const [selectedRide, setSelectedRide] = useState<number | null>(null);

  // Mock active rides data
  const activeRides = [
    {
      id: 1,
      riderId: 'R001',
      riderName: 'Alex Johnson',
      driverId: 'D045',
      driverName: 'Mike Rodriguez',
      status: 'in_progress',
      pickup: '123 Main St, Downtown',
      dropoff: '456 Oak Ave, Uptown',
      estimatedTime: '12 min',
      fare: '$18.50',
      distance: '4.2 miles'
    },
    {
      id: 2,
      riderId: 'R002',
      riderName: 'Sarah Chen',
      driverId: null,
      driverName: null,
      status: 'pending',
      pickup: '789 Pine St, Mall District',
      dropoff: '321 Cedar Rd, Business Park',
      estimatedTime: 'Finding driver...',
      fare: '$22.75',
      distance: '5.8 miles'
    },
    {
      id: 3,
      riderId: 'R003',
      riderName: 'David Miller',
      driverId: 'D029',
      driverName: 'Lisa Wang',
      status: 'pickup',
      pickup: '555 Broadway, Theater District',
      dropoff: '888 First Ave, Financial District',
      estimatedTime: '3 min',
      fare: '$15.25',
      distance: '3.1 miles'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#f59e0b';
      case 'pickup': return '#3b82f6';
      case 'in_progress': return '#10b981';
      default: return '#6b7280';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Finding Driver';
      case 'pickup': return 'Driver En Route';
      case 'in_progress': return 'In Progress';
      default: return 'Unknown';
    }
  };

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', height: 'calc(100vh - 200px)' }}>
        {/* Live Map Placeholder */}
        <div className="chart-card">
          <h3 className="chart-title">Live Map View</h3>
          <div style={{ 
            height: '500px', 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '18px',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{ textAlign: 'center' }}>
              <MapPin size={48} style={{ marginBottom: '16px' }} />
              <div>Interactive Map Integration</div>
              <div style={{ fontSize: '14px', marginTop: '8px', opacity: 0.8 }}>
                Real-time driver & ride tracking
              </div>
            </div>
            
            {/* Mock map pins */}
            <div style={{ position: 'absolute', top: '20%', left: '30%', background: '#10b981', padding: '4px', borderRadius: '50%' }}>
              <Navigation size={12} color="white" />
            </div>
            <div style={{ position: 'absolute', top: '60%', left: '70%', background: '#3b82f6', padding: '4px', borderRadius: '50%' }}>
              <Navigation size={12} color="white" />
            </div>
            <div style={{ position: 'absolute', top: '40%', left: '50%', background: '#f59e0b', padding: '4px', borderRadius: '50%' }}>
              <User size={12} color="white" />
            </div>
          </div>
        </div>

        {/* Active Rides List */}
        <div className="chart-card">
          <h3 className="chart-title">Active Rides ({activeRides.length})</h3>
          <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
            {activeRides.map((ride) => (
              <div 
                key={ride.id} 
                style={{
                  padding: '16px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  marginBottom: '12px',
                  cursor: 'pointer',
                  backgroundColor: selectedRide === ride.id ? '#f0f9ff' : 'white',
                  borderColor: selectedRide === ride.id ? '#3b82f6' : '#e2e8f0'
                }}
                onClick={() => setSelectedRide(ride.id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ fontWeight: 600, fontSize: '16px' }}>
                    Ride #{ride.id.toString().padStart(4, '0')}
                  </div>
                  <div style={{ 
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: 500,
                    color: 'white',
                    backgroundColor: getStatusColor(ride.status)
                  }}>
                    {getStatusText(ride.status)}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>RIDER</div>
                    <div style={{ fontWeight: 500 }}>{ride.riderName}</div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>ID: {ride.riderId}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>DRIVER</div>
                    <div style={{ fontWeight: 500 }}>{ride.driverName || 'Assigning...'}</div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>
                      {ride.driverId ? `ID: ${ride.driverId}` : 'Searching...'}
                    </div>
                  </div>
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <MapPin size={14} color="#10b981" />
                    <span style={{ fontSize: '14px' }}>{ride.pickup}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <MapPin size={14} color="#ef4444" />
                    <span style={{ fontSize: '14px' }}>{ride.dropoff}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#6b7280' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={12} />
                    {ride.estimatedTime}
                  </div>
                  <div>{ride.distance}</div>
                  <div style={{ fontWeight: 600, color: '#1e293b' }}>{ride.fare}</div>
                </div>

                {selectedRide === ride.id && (
                  <div style={{ 
                    marginTop: '16px',
                    paddingTop: '16px',
                    borderTop: '1px solid #e2e8f0',
                    display: 'flex',
                    gap: '8px'
                  }}>
                    <button className="btn btn-primary" style={{ flex: 1, fontSize: '12px', padding: '8px' }}>
                      <Phone size={14} />
                      Call Rider
                    </button>
                    {ride.driverId && (
                      <button className="btn btn-secondary" style={{ flex: 1, fontSize: '12px', padding: '8px' }}>
                        <Phone size={14} />
                        Call Driver
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dispatch;
import React from 'react';

const Dispatch: React.FC = () => {
  return (
    <div style={{ padding: '20px' }}>
      <h2>Dispatch Center</h2>
      <p>Real-time dispatch operations and ride coordination.</p>
    </div>
  );
};

export default Dispatch;
