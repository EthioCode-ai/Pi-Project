
import React, { useState, useEffect, useRef } from 'react';
import { 
  MapPin, 
  Navigation, 
  Phone, 
  MessageCircle, 
  Star, 
  DollarSign, 
  Clock, 
  User, 
  Menu,
  Power,
  CheckCircle,
  XCircle,
  AlertCircle,
  BarChart3,
  Settings,
  Bell,
  CarFront,
  Route,
  Fuel,
  Battery,
  Shield
} from 'lucide-react';

declare global {
  interface Window {
    google: any;
  }
}

interface RideRequest {
  id: string;
  rider: {
    name: string;
    rating: number;
    photo?: string;
    phone: string;
  };
  pickup: {
    address: string;
    coordinates: { lat: number; lng: number };
  };
  destination: {
    address: string;
    coordinates: { lat: number; lng: number };
  };
  fare: number;
  distance: string;
  duration: string;
  surgeMultiplier?: number;
}

interface Trip {
  id: string;
  rider: {
    name: string;
    rating: number;
    photo?: string;
    phone: string;
  };
  pickup: string;
  destination: string;
  fare: number;
  status: 'accepted' | 'pickup' | 'enroute' | 'completed';
  startTime: string;
}

interface EarningsData {
  today: number;
  week: number;
  month: number;
  trips: number;
  hours: number;
  rating: number;
}

const DriverApp: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [driverStatus, setDriverStatus] = useState<'offline' | 'online' | 'busy'>('offline');
  const [currentLocation, setCurrentLocation] = useState<{lat: number; lng: number} | null>(null);
  const [rideRequest, setRideRequest] = useState<RideRequest | null>(null);
  const [currentTrip, setCurrentTrip] = useState<Trip | null>(null);
  const [showEarnings, setShowEarnings] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [requestTimeout, setRequestTimeout] = useState<number>(0);
  const [batteryLevel, setBatteryLevel] = useState(85);
  const [fuelLevel, setFuelLevel] = useState(75);

  const earnings: EarningsData = {
    today: 247.50,
    week: 1580.25,
    month: 6420.80,
    trips: 23,
    hours: 8.5,
    rating: 4.8
  };

  // Mock ride request
  const mockRideRequest: RideRequest = {
    id: 'R12345',
    rider: {
      name: 'Sarah Johnson',
      rating: 4.9,
      phone: '+1 (555) 0123'
    },
    pickup: {
      address: '123 Main St, New York, NY 10001',
      coordinates: { lat: 40.7128, lng: -74.0060 }
    },
    destination: {
      address: '456 Broadway, New York, NY 10013',
      coordinates: { lat: 40.7195, lng: -74.0089 }
    },
    fare: 18.50,
    distance: '2.3 mi',
    duration: '12 min',
    surgeMultiplier: 1.2
  };

  // Initialize map
  useEffect(() => {
    if (mapRef.current && window.google && !map) {
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        zoom: 15,
        center: { lat: 40.7128, lng: -74.0060 },
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ],
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false
      });
      setMap(mapInstance);
    }
  }, [map]);

  // Get current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCurrentLocation(location);
          if (map) {
            map.setCenter(location);
            // Add driver marker
            new window.google.maps.Marker({
              position: location,
              map: map,
              icon: {
                url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                  <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="16" cy="16" r="14" fill="#3b82f6" stroke="white" stroke-width="2"/>
                    <text x="16" y="20" text-anchor="middle" fill="white" font-size="16">🚗</text>
                  </svg>
                `),
                scaledSize: new window.google.maps.Size(32, 32),
                anchor: new window.google.maps.Point(16, 16)
              },
              title: 'Your Location'
            });
          }
        },
        (error) => console.error('Error getting location:', error)
      );
    }
  }, [map]);

  // Simulate ride request
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (driverStatus === 'online' && !rideRequest && !currentTrip) {
      interval = setInterval(() => {
        if (Math.random() > 0.7) { // 30% chance every 10 seconds
          setRideRequest(mockRideRequest);
          setRequestTimeout(30); // 30 second timeout
        }
      }, 10000);
    }
    return () => clearInterval(interval);
  }, [driverStatus, rideRequest, currentTrip]);

  // Request timeout countdown
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (requestTimeout > 0) {
      interval = setInterval(() => {
        setRequestTimeout(prev => {
          if (prev <= 1) {
            setRideRequest(null);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [requestTimeout]);

  const toggleDriverStatus = () => {
    const newStatus = driverStatus === 'offline' ? 'online' : 'offline';
    setDriverStatus(newStatus);
    if (newStatus === 'offline') {
      setRideRequest(null);
      setCurrentTrip(null);
      setRequestTimeout(0);
    }
  };

  const acceptRide = () => {
    if (rideRequest) {
      setCurrentTrip({
        id: rideRequest.id,
        rider: rideRequest.rider,
        pickup: rideRequest.pickup.address,
        destination: rideRequest.destination.address,
        fare: rideRequest.fare,
        status: 'accepted',
        startTime: new Date().toISOString()
      });
      setRideRequest(null);
      setRequestTimeout(0);
      setDriverStatus('busy');
    }
  };

  const declineRide = () => {
    setRideRequest(null);
    setRequestTimeout(0);
  };

  const updateTripStatus = (status: Trip['status']) => {
    if (currentTrip) {
      setCurrentTrip({ ...currentTrip, status });
      if (status === 'completed') {
        setTimeout(() => {
          setCurrentTrip(null);
          setDriverStatus('online');
        }, 3000);
      }
    }
  };

  const getStatusColor = () => {
    switch (driverStatus) {
      case 'online': return '#10b981';
      case 'busy': return '#f59e0b';
      case 'offline': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getStatusText = () => {
    switch (driverStatus) {
      case 'online': return 'Online - Looking for rides';
      case 'busy': return 'Busy - On a trip';
      case 'offline': return 'Offline';
      default: return 'Offline';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div style={{ 
      maxWidth: '450px', 
      margin: '0 auto', 
      height: '100vh', 
      backgroundColor: '#f8fafc', 
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
        color: 'white',
        padding: '16px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            backgroundColor: getStatusColor()
          }} />
          <div>
            <div style={{ fontSize: '18px', fontWeight: '700' }}>RideShare Driver</div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>{getStatusText()}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => setShowEarnings(true)}
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: 'none',
              borderRadius: '8px',
              padding: '8px',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            <BarChart3 size={20} />
          </button>
          <button
            onClick={() => setShowSettings(true)}
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: 'none',
              borderRadius: '8px',
              padding: '8px',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            <Settings size={20} />
          </button>
        </div>
      </div>

      {/* Status Toggle */}
      <div style={{ padding: '20px' }}>
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '20px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          marginBottom: '20px'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <div>
              <div style={{ fontSize: '18px', fontWeight: '700', color: '#1f2937' }}>
                Driver Status
              </div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>
                Tap to go {driverStatus === 'offline' ? 'online' : 'offline'}
              </div>
            </div>
            <button
              onClick={toggleDriverStatus}
              disabled={driverStatus === 'busy'}
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                border: 'none',
                background: driverStatus === 'offline' 
                  ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                  : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                color: 'white',
                fontSize: '32px',
                cursor: driverStatus === 'busy' ? 'not-allowed' : 'pointer',
                opacity: driverStatus === 'busy' ? 0.6 : 1,
                transition: 'all 0.3s ease'
              }}
            >
              <Power size={32} />
            </button>
          </div>
          
          {/* Vehicle Status */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
            padding: '16px',
            backgroundColor: '#f8fafc',
            borderRadius: '12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Battery size={16} color={batteryLevel > 20 ? '#10b981' : '#ef4444'} />
              <span style={{ fontSize: '14px' }}>{batteryLevel}%</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Fuel size={16} color={fuelLevel > 25 ? '#10b981' : '#f59e0b'} />
              <span style={{ fontSize: '14px' }}>{fuelLevel}%</span>
            </div>
          </div>
        </div>

        {/* Today's Earnings Summary */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '20px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          marginBottom: '20px'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '16px',
            textAlign: 'center'
          }}>
            <div>
              <div style={{ fontSize: '24px', fontWeight: '700', color: '#10b981' }}>
                {formatCurrency(earnings.today)}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Today</div>
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: '700', color: '#3b82f6' }}>
                {earnings.trips}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Trips</div>
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: '700', color: '#f59e0b' }}>
                {earnings.hours}h
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Online</div>
            </div>
          </div>
        </div>
      </div>

      {/* Map */}
      <div style={{ 
        flex: 1, 
        position: 'relative',
        height: 'calc(100vh - 320px)'
      }}>
        <div
          ref={mapRef}
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '16px 16px 0 0'
          }}
        />
      </div>

      {/* Ride Request Modal */}
      {rideRequest && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '24px',
            width: '100%',
            maxWidth: '400px',
            animation: 'slideUp 0.3s ease-out'
          }}>
            {/* Timeout indicator */}
            <div style={{
              width: '100%',
              height: '4px',
              backgroundColor: '#e5e7eb',
              borderRadius: '2px',
              marginBottom: '20px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${(requestTimeout / 30) * 100}%`,
                height: '100%',
                backgroundColor: requestTimeout <= 10 ? '#ef4444' : '#f59e0b',
                transition: 'width 1s linear'
              }} />
            </div>

            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{ fontSize: '24px', fontWeight: '700', color: '#1f2937' }}>
                New Ride Request
              </div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>
                {requestTimeout} seconds to accept
              </div>
            </div>

            {/* Rider Info */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '16px',
              backgroundColor: '#f8fafc',
              borderRadius: '12px',
              marginBottom: '16px'
            }}>
              <div style={{
                width: '50px',
                height: '50px',
                borderRadius: '50%',
                backgroundColor: '#e5e7eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px'
              }}>
                👤
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '600', color: '#1f2937' }}>
                  {rideRequest.rider.name}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Star size={14} fill="#fbbf24" color="#fbbf24" />
                  <span style={{ fontSize: '14px', color: '#6b7280' }}>
                    {rideRequest.rider.rating}
                  </span>
                </div>
              </div>
              <button style={{
                background: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '8px',
                cursor: 'pointer'
              }}>
                <Phone size={16} />
              </button>
            </div>

            {/* Trip Details */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                marginBottom: '12px'
              }}>
                <div style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: '#10b981',
                  marginTop: '6px'
                }} />
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
                    Pickup
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>
                    {rideRequest.pickup.address}
                  </div>
                </div>
              </div>
              <div style={{
                width: '2px',
                height: '20px',
                backgroundColor: '#e5e7eb',
                marginLeft: '3px',
                marginBottom: '12px'
              }} />
              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px'
              }}>
                <div style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: '#ef4444',
                  marginTop: '6px'
                }} />
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
                    Destination
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>
                    {rideRequest.destination.address}
                  </div>
                </div>
              </div>
            </div>

            {/* Trip Stats */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: '12px',
              marginBottom: '20px',
              padding: '16px',
              backgroundColor: '#f8fafc',
              borderRadius: '12px'
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '18px', fontWeight: '700', color: '#10b981' }}>
                  {formatCurrency(rideRequest.fare)}
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Fare</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '18px', fontWeight: '700', color: '#3b82f6' }}>
                  {rideRequest.distance}
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Distance</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '18px', fontWeight: '700', color: '#f59e0b' }}>
                  {rideRequest.duration}
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Duration</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={declineRide}
                style={{
                  flex: 1,
                  background: '#f3f4f6',
                  color: '#374151',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '16px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Decline
              </button>
              <button
                onClick={acceptRide}
                style={{
                  flex: 1,
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '16px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Current Trip Modal */}
      {currentTrip && (
        <div style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'white',
          borderRadius: '20px 20px 0 0',
          padding: '24px',
          boxShadow: '0 -4px 6px -1px rgba(0, 0, 0, 0.1)',
          zIndex: 1000
        }}>
          <div style={{
            width: '40px',
            height: '4px',
            backgroundColor: '#e5e7eb',
            borderRadius: '2px',
            margin: '0 auto 20px'
          }} />

          {/* Trip Progress */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '20px'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: '20px',
              backgroundColor: currentTrip.status === 'accepted' ? '#dbeafe' : '#f3f4f6',
              color: currentTrip.status === 'accepted' ? '#1d4ed8' : '#6b7280'
            }}>
              <CheckCircle size={16} />
              <span style={{ fontSize: '14px', fontWeight: '600' }}>Accepted</span>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: '20px',
              backgroundColor: currentTrip.status === 'pickup' ? '#dbeafe' : '#f3f4f6',
              color: currentTrip.status === 'pickup' ? '#1d4ed8' : '#6b7280'
            }}>
              <Navigation size={16} />
              <span style={{ fontSize: '14px', fontWeight: '600' }}>Pickup</span>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: '20px',
              backgroundColor: currentTrip.status === 'enroute' ? '#dbeafe' : '#f3f4f6',
              color: currentTrip.status === 'enroute' ? '#1d4ed8' : '#6b7280'
            }}>
              <Route size={16} />
              <span style={{ fontSize: '14px', fontWeight: '600' }}>En Route</span>
            </div>
          </div>

          {/* Rider Info */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '50px',
                height: '50px',
                borderRadius: '50%',
                backgroundColor: '#e5e7eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px'
              }}>
                👤
              </div>
              <div>
                <div style={{ fontWeight: '600', color: '#1f2937' }}>
                  {currentTrip.rider.name}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Star size={14} fill="#fbbf24" color="#fbbf24" />
                  <span style={{ fontSize: '14px', color: '#6b7280' }}>
                    {currentTrip.rider.rating}
                  </span>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button style={{
                background: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '12px',
                cursor: 'pointer'
              }}>
                <Phone size={18} />
              </button>
              <button style={{
                background: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '12px',
                cursor: 'pointer'
              }}>
                <MessageCircle size={18} />
              </button>
            </div>
          </div>

          {/* Trip Actions */}
          {currentTrip.status === 'accepted' && (
            <button
              onClick={() => updateTripStatus('pickup')}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                padding: '16px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Navigate to Pickup
            </button>
          )}

          {currentTrip.status === 'pickup' && (
            <button
              onClick={() => updateTripStatus('enroute')}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                padding: '16px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Picked Up - Start Trip
            </button>
          )}

          {currentTrip.status === 'enroute' && (
            <button
              onClick={() => updateTripStatus('completed')}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                padding: '16px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Complete Trip - {formatCurrency(currentTrip.fare)}
            </button>
          )}

          {currentTrip.status === 'completed' && (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <CheckCircle size={48} color="#10b981" style={{ margin: '0 auto 12px' }} />
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#1f2937' }}>
                Trip Completed!
              </div>
              <div style={{ fontSize: '16px', color: '#10b981', fontWeight: '600' }}>
                {formatCurrency(currentTrip.fare)} earned
              </div>
            </div>
          )}
        </div>
      )}

      {/* Earnings Modal */}
      {showEarnings && (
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
          padding: '20px',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '24px',
            width: '100%',
            maxWidth: '400px'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '24px'
            }}>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1f2937', margin: 0 }}>
                Earnings Summary
              </h3>
              <button
                onClick={() => setShowEarnings(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  padding: '4px'
                }}
              >
                ×
              </button>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '16px'
            }}>
              <div style={{
                padding: '20px',
                backgroundColor: '#f0f9ff',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#0284c7' }}>
                  {formatCurrency(earnings.today)}
                </div>
                <div style={{ color: '#6b7280' }}>Today's Earnings</div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px'
              }}>
                <div style={{
                  padding: '16px',
                  backgroundColor: '#f0fdf4',
                  borderRadius: '12px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#16a34a' }}>
                    {formatCurrency(earnings.week)}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>This Week</div>
                </div>
                <div style={{
                  padding: '16px',
                  backgroundColor: '#fef3c7',
                  borderRadius: '12px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#d97706' }}>
                    {formatCurrency(earnings.month)}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>This Month</div>
                </div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '12px'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '20px', fontWeight: '700', color: '#1f2937' }}>
                    {earnings.trips}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Trips</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '20px', fontWeight: '700', color: '#1f2937' }}>
                    {earnings.hours}h
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Online</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '20px', fontWeight: '700', color: '#1f2937' }}>
                    {earnings.rating}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Rating</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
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
          padding: '20px',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '24px',
            width: '100%',
            maxWidth: '400px'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '24px'
            }}>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1f2937', margin: 0 }}>
                Settings
              </h3>
              <button
                onClick={() => setShowSettings(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  padding: '4px'
                }}
              >
                ×
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                backgroundColor: '#f8fafc',
                borderRadius: '12px'
              }}>
                <span style={{ fontWeight: '600', color: '#1f2937' }}>Notifications</span>
                <Bell size={20} color="#6b7280" />
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                backgroundColor: '#f8fafc',
                borderRadius: '12px'
              }}>
                <span style={{ fontWeight: '600', color: '#1f2937' }}>Vehicle Info</span>
                <CarFront size={20} color="#6b7280" />
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                backgroundColor: '#f8fafc',
                borderRadius: '12px'
              }}>
                <span style={{ fontWeight: '600', color: '#1f2937' }}>Insurance</span>
                <Shield size={20} color="#6b7280" />
              </div>
            </div>
          </div>
        </div>
      )}

      <style>
        {`
          @keyframes slideUp {
            from {
              transform: translateY(50px);
              opacity: 0;
            }
            to {
              transform: translateY(0);
              opacity: 1;
            }
          }
        `}
      </style>
    </div>
  );
};

export default DriverApp;
