import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, CreditCard, Edit, Trash2, Phone, MessageCircle } from 'lucide-react';

interface ScheduledRide {
  id: string;
  pickupAddress: string;
  destinationAddress: string;
  scheduledTime: Date;
  vehicleType: string;
  vehicleIcon: string;
  estimatedFare: number;
  status: 'scheduled' | 'confirmed' | 'cancelled';
  paymentMethod: string;
  createdAt: Date;
}

interface ScheduledRidesManagerProps {
  onEditRide?: (rideId: string) => void;
  onCancelRide?: (rideId: string) => void;
  onContactSupport?: (rideId: string) => void;
}

export default function ScheduledRidesManager({
  onEditRide,
  onCancelRide,
  onContactSupport
}: ScheduledRidesManagerProps) {
  const [scheduledRides, setScheduledRides] = useState<ScheduledRide[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'upcoming' | 'past'>('upcoming');

  // Load scheduled rides
  useEffect(() => {
    loadScheduledRides();
  }, []);

  const loadScheduledRides = async () => {
    setLoading(true);
    try {
      // In a real app, this would be an API call
      // For now, we'll simulate with localStorage
      const stored = localStorage.getItem('scheduledRides');
      const rides: ScheduledRide[] = stored ? JSON.parse(stored) : [];
      
      // Add some mock data if empty
      if (rides.length === 0) {
        const mockRides: ScheduledRide[] = [
          {
            id: '1',
            pickupAddress: '123 Main St, Downtown',
            destinationAddress: 'Northwest Arkansas Airport',
            scheduledTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
            vehicleType: 'Premium',
            vehicleIcon: '🏎️',
            estimatedFare: 22.90,
            status: 'scheduled',
            paymentMethod: 'Credit Card **** 4242',
            createdAt: new Date()
          },
          {
            id: '2',
            pickupAddress: '456 Business Ave, Office District',
            destinationAddress: '789 Conference Center Blvd',
            scheduledTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // In 3 days
            vehicleType: 'Business',
            vehicleIcon: '💼',
            estimatedFare: 28.50,
            status: 'confirmed',
            paymentMethod: 'Apple Pay',
            createdAt: new Date(Date.now() - 60 * 60 * 1000) // 1 hour ago
          }
        ];
        localStorage.setItem('scheduledRides', JSON.stringify(mockRides));
        setScheduledRides(mockRides);
      } else {
        // Convert stored dates back to Date objects
        const ridesWithDates = rides.map(ride => ({
          ...ride,
          scheduledTime: new Date(ride.scheduledTime),
          createdAt: new Date(ride.createdAt)
        }));
        setScheduledRides(ridesWithDates);
      }
    } catch (error) {
      console.error('Error loading scheduled rides:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredRides = () => {
    const now = new Date();
    
    switch (selectedFilter) {
      case 'upcoming':
        return scheduledRides.filter(ride => 
          ride.scheduledTime > now && ride.status !== 'cancelled'
        );
      case 'past':
        return scheduledRides.filter(ride => 
          ride.scheduledTime < now || ride.status === 'cancelled'
        );
      default:
        return scheduledRides;
    }
  };

  const handleCancelRide = async (rideId: string) => {
    try {
      const updatedRides = scheduledRides.map(ride => 
        ride.id === rideId ? { ...ride, status: 'cancelled' as const } : ride
      );
      setScheduledRides(updatedRides);
      localStorage.setItem('scheduledRides', JSON.stringify(updatedRides));
      
      if (onCancelRide) {
        onCancelRide(rideId);
      }
    } catch (error) {
      console.error('Error cancelling ride:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return '#f59e0b';
      case 'confirmed': return '#10b981';
      case 'cancelled': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'scheduled': return 'Scheduled';
      case 'confirmed': return 'Confirmed';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  const formatScheduledTime = (date: Date) => {
    const now = new Date();
    const timeDiff = date.getTime() - now.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

    let dateStr = '';
    if (daysDiff === 1) {
      dateStr = 'Tomorrow';
    } else if (daysDiff === 0) {
      dateStr = 'Today';
    } else if (daysDiff < 7) {
      dateStr = date.toLocaleDateString('en-US', { weekday: 'long' });
    } else {
      dateStr = date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    }

    const timeStr = date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });

    return { dateStr, timeStr };
  };

  const filteredRides = getFilteredRides();

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f8fafc',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '20px',
        color: 'white'
      }}>
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>
          Scheduled Rides
        </h1>
        <p style={{ margin: 0, fontSize: '16px', opacity: 0.9 }}>
          Manage your upcoming and past scheduled rides
        </p>
      </div>

      <div style={{ padding: '20px' }}>
        {/* Filter Tabs */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '20px',
          backgroundColor: '#f3f4f6',
          padding: '4px',
          borderRadius: '12px',
          width: 'fit-content'
        }}>
          {[
            { key: 'upcoming', label: 'Upcoming', count: scheduledRides.filter(r => r.scheduledTime > new Date() && r.status !== 'cancelled').length },
            { key: 'all', label: 'All Rides', count: scheduledRides.length },
            { key: 'past', label: 'Past', count: scheduledRides.filter(r => r.scheduledTime < new Date() || r.status === 'cancelled').length }
          ].map(({ key, label, count }) => (
            <button
              key={key}
              onClick={() => setSelectedFilter(key as any)}
              style={{
                padding: '12px 20px',
                border: 'none',
                borderRadius: '10px',
                backgroundColor: selectedFilter === key ? 'white' : 'transparent',
                color: selectedFilter === key ? '#1f2937' : '#6b7280',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: selectedFilter === key ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              {label} ({count})
            </button>
          ))}
        </div>

        {/* Rides List */}
        {loading ? (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            color: '#6b7280'
          }}>
            Loading scheduled rides...
          </div>
        ) : filteredRides.length === 0 ? (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '40px',
            textAlign: 'center',
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
          }}>
            <Calendar size={48} style={{ color: '#d1d5db', marginBottom: '16px' }} />
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
              No {selectedFilter === 'all' ? '' : selectedFilter} rides found
            </h3>
            <p style={{ margin: 0, color: '#6b7280' }}>
              {selectedFilter === 'upcoming' 
                ? "You don't have any upcoming scheduled rides." 
                : "No rides match your current filter."}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {filteredRides.map((ride) => {
              const { dateStr, timeStr } = formatScheduledTime(ride.scheduledTime);
              const isPast = ride.scheduledTime < new Date();
              
              return (
                <div
                  key={ride.id}
                  style={{
                    backgroundColor: 'white',
                    borderRadius: '16px',
                    padding: '20px',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                    opacity: ride.status === 'cancelled' ? 0.7 : 1
                  }}
                >
                  {/* Ride Header */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '16px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '24px' }}>{ride.vehicleIcon}</span>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#1f2937' }}>
                          {ride.vehicleType}
                        </h3>
                        <div style={{
                          display: 'inline-block',
                          padding: '4px 8px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: '600',
                          backgroundColor: `${getStatusColor(ride.status)}20`,
                          color: getStatusColor(ride.status)
                        }}>
                          {getStatusText(ride.status)}
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '18px', fontWeight: '700', color: '#1f2937' }}>
                        ${ride.estimatedFare.toFixed(2)}
                      </div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>
                        {ride.paymentMethod}
                      </div>
                    </div>
                  </div>

                  {/* Trip Details */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      marginBottom: '12px'
                    }}>
                      <MapPin size={16} style={{ color: '#10b981', marginTop: '2px' }} />
                      <div>
                        <div style={{ fontSize: '14px', color: '#6b7280' }}>From</div>
                        <div style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937' }}>
                          {ride.pickupAddress}
                        </div>
                      </div>
                    </div>

                    <div style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      marginBottom: '16px'
                    }}>
                      <MapPin size={16} style={{ color: '#ef4444', marginTop: '2px' }} />
                      <div>
                        <div style={{ fontSize: '14px', color: '#6b7280' }}>To</div>
                        <div style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937' }}>
                          {ride.destinationAddress}
                        </div>
                      </div>
                    </div>

                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px',
                      backgroundColor: '#f8fafc',
                      borderRadius: '8px'
                    }}>
                      <Calendar size={16} style={{ color: '#3b82f6' }} />
                      <div>
                        <span style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937' }}>
                          {dateStr}
                        </span>
                        <span style={{ fontSize: '16px', color: '#6b7280', marginLeft: '8px' }}>
                          at {timeStr}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  {ride.status !== 'cancelled' && !isPast && (
                    <div style={{
                      display: 'flex',
                      gap: '12px',
                      paddingTop: '16px',
                      borderTop: '1px solid #f3f4f6'
                    }}>
                      <button
                        onClick={() => onEditRide && onEditRide(ride.id)}
                        style={{
                          flex: 1,
                          padding: '12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '8px',
                          backgroundColor: 'white',
                          color: '#374151',
                          fontSize: '14px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px'
                        }}
                      >
                        <Edit size={16} />
                        Modify
                      </button>
                      
                      <button
                        onClick={() => handleCancelRide(ride.id)}
                        style={{
                          flex: 1,
                          padding: '12px',
                          border: '1px solid #fecaca',
                          borderRadius: '8px',
                          backgroundColor: '#fef2f2',
                          color: '#dc2626',
                          fontSize: '14px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px'
                        }}
                      >
                        <Trash2 size={16} />
                        Cancel
                      </button>
                    </div>
                  )}

                  {/* Support Contact for Past/Cancelled Rides */}
                  {(ride.status === 'cancelled' || isPast) && (
                    <div style={{
                      paddingTop: '16px',
                      borderTop: '1px solid #f3f4f6'
                    }}>
                      <button
                        onClick={() => onContactSupport && onContactSupport(ride.id)}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '8px',
                          backgroundColor: 'white',
                          color: '#374151',
                          fontSize: '14px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px'
                        }}
                      >
                        <MessageCircle size={16} />
                        Contact Support
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// Helper function to save a new scheduled ride
export const saveScheduledRide = (ride: Omit<ScheduledRide, 'id' | 'createdAt'>) => {
  const stored = localStorage.getItem('scheduledRides');
  const rides: ScheduledRide[] = stored ? JSON.parse(stored) : [];
  
  const newRide: ScheduledRide = {
    ...ride,
    id: Math.random().toString(36).substr(2, 9),
    createdAt: new Date()
  };
  
  rides.push(newRide);
  localStorage.setItem('scheduledRides', JSON.stringify(rides));
  
  return newRide;
};