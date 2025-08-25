
import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Clock, Star, DollarSign, User, Menu, X, Car, Route } from 'lucide-react';

export default function DriverApp() {
  const [isOnline, setIsOnline] = useState(false);
  const [currentTrip, setCurrentTrip] = useState(null);
  const [earnings, setEarnings] = useState({ today: 0, week: 0 });
  const [menuOpen, setMenuOpen] = useState(false);
  const [tripRequests, setTripRequests] = useState([]);

  const handleGoOnline = () => {
    setIsOnline(true);
    // Simulate receiving a trip request
    setTimeout(() => {
      setTripRequests([{
        id: 1,
        pickup: '123 Main St',
        destination: '456 Oak Ave',
        distance: '2.3 miles',
        estimatedEarnings: '$8.50',
        passengerName: 'Sarah Johnson',
        rating: 4.9
      }]);
    }, 2000);
  };

  const handleAcceptTrip = (tripId) => {
    const trip = tripRequests.find(t => t.id === tripId);
    setCurrentTrip({ ...trip, status: 'pickup' });
    setTripRequests([]);
  };

  const handleTripAction = () => {
    if (currentTrip.status === 'pickup') {
      setCurrentTrip({ ...currentTrip, status: 'enroute' });
    } else if (currentTrip.status === 'enroute') {
      setCurrentTrip({ ...currentTrip, status: 'completed' });
      setEarnings(prev => ({
        today: prev.today + 8.50,
        week: prev.week + 8.50
      }));
      setTimeout(() => {
        setCurrentTrip(null);
      }, 2000);
    }
  };

  return (
    <div style={{
      maxWidth: '375px',
      margin: '0 auto',
      background: 'white',
      minHeight: '100vh',
      position: 'relative',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #10b981, #059669)',
        color: 'white',
        padding: '20px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <h1 style={{ fontSize: '20px', fontWeight: '600', margin: 0 }}>Driver App</h1>
        <button 
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            padding: '8px'
          }}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Side Menu */}
      {menuOpen && (
        <div style={{
          position: 'absolute',
          top: '64px',
          right: 0,
          background: 'white',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          borderRadius: '8px',
          margin: '16px',
          padding: '16px',
          zIndex: 1000,
          minWidth: '200px'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px' }}>
              <User size={16} />
              <span>Profile</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px' }}>
              <DollarSign size={16} />
              <span>Earnings</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px' }}>
              <Clock size={16} />
              <span>Trip History</span>
            </div>
          </div>
        </div>
      )}

      {/* Status Toggle */}
      <div style={{ padding: '16px' }}>
        <div style={{
          background: isOnline ? '#dcfce7' : '#fee2e2',
          border: `1px solid ${isOnline ? '#16a34a' : '#ef4444'}`,
          borderRadius: '12px',
          padding: '16px',
          textAlign: 'center'
        }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '18px' }}>
            {isOnline ? '🟢 Online' : '🔴 Offline'}
          </h3>
          <button
            onClick={() => isOnline ? setIsOnline(false) : handleGoOnline()}
            style={{
              background: isOnline ? '#ef4444' : '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '12px 24px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            {isOnline ? 'Go Offline' : 'Go Online'}
          </button>
        </div>
      </div>

      {/* Earnings Card */}
      <div style={{ padding: '0 16px 16px' }}>
        <div style={{
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '16px'
        }}>
          <h4 style={{ margin: '0 0 12px 0', fontSize: '16px' }}>Earnings</h4>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#6b7280' }}>Today</p>
              <p style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: '#10b981' }}>
                ${earnings.today.toFixed(2)}
              </p>
            </div>
            <div>
              <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#6b7280' }}>This Week</p>
              <p style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: '#10b981' }}>
                ${earnings.week.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Map Area */}
      <div style={{ padding: '0 16px 16px' }}>
        <div style={{
          height: '250px',
          background: 'linear-gradient(45deg, #e0f2fe, #b3e5fc)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '12px',
          position: 'relative'
        }}>
          <div style={{
            textAlign: 'center',
            color: '#0277bd'
          }}>
            <MapPin size={48} />
            <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>Driver Map View</p>
          </div>

          {isOnline && !currentTrip && !tripRequests.length && (
            <div style={{
              position: 'absolute',
              top: '16px',
              left: '16px',
              background: 'white',
              padding: '8px 12px',
              borderRadius: '20px',
              fontSize: '12px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
              🔍 Looking for rides...
            </div>
          )}
        </div>
      </div>

      {/* Trip Requests */}
      {tripRequests.map(request => (
        <div key={request.id} style={{ padding: '0 16px 16px' }}>
          <div style={{
            background: '#fef3c7',
            border: '1px solid #fbbf24',
            borderRadius: '12px',
            padding: '16px'
          }}>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '16px' }}>New Ride Request</h4>
            <div style={{ marginBottom: '12px' }}>
              <p style={{ margin: '0 0 4px 0', fontSize: '14px' }}>
                <strong>Pickup:</strong> {request.pickup}
              </p>
              <p style={{ margin: '0 0 4px 0', fontSize: '14px' }}>
                <strong>Destination:</strong> {request.destination}
              </p>
              <p style={{ margin: '0 0 4px 0', fontSize: '14px' }}>
                <strong>Distance:</strong> {request.distance}
              </p>
              <p style={{ margin: 0, fontSize: '14px', color: '#10b981', fontWeight: '600' }}>
                Estimated earnings: {request.estimatedEarnings}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => handleAcceptTrip(request.id)}
                style={{
                  flex: 1,
                  background: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Accept
              </button>
              <button
                onClick={() => setTripRequests([])}
                style={{
                  flex: 1,
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                Decline
              </button>
            </div>
          </div>
        </div>
      ))}

      {/* Active Trip */}
      {currentTrip && (
        <div style={{ padding: '0 16px 16px' }}>
          <div style={{
            background: '#dcfce7',
            border: '1px solid #16a34a',
            borderRadius: '12px',
            padding: '16px'
          }}>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '16px' }}>
              {currentTrip.status === 'pickup' ? 'Pickup Passenger' : 
               currentTrip.status === 'enroute' ? 'En Route' : 'Trip Completed'}
            </h4>
            
            <div style={{ marginBottom: '12px' }}>
              <p style={{ margin: '0 0 4px 0', fontSize: '14px' }}>
                <strong>Passenger:</strong> {currentTrip.passengerName}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                <Star size={12} style={{ color: '#fbbf24', fill: '#fbbf24' }} />
                <span style={{ fontSize: '12px' }}>{currentTrip.rating}</span>
              </div>
              
              {currentTrip.status === 'pickup' && (
                <p style={{ margin: '0 0 4px 0', fontSize: '14px' }}>
                  <strong>Pickup:</strong> {currentTrip.pickup}
                </p>
              )}
              
              <p style={{ margin: '0 0 4px 0', fontSize: '14px' }}>
                <strong>Destination:</strong> {currentTrip.destination}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
              <div style={{
                flex: 1,
                background: currentTrip.status === 'pickup' ? '#dbeafe' : '#f3f4f6',
                color: currentTrip.status === 'pickup' ? '#1d4ed8' : '#6b7280',
                border: 'none',
                borderRadius: '20px',
                padding: '8px 12px',
                fontSize: '12px',
                fontWeight: '600',
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px'
              }}>
                <Car size={14} />
                <span>Pickup</span>
              </div>
              
              <div style={{
                flex: 1,
                background: currentTrip.status === 'enroute' ? '#dbeafe' : '#f3f4f6',
                color: currentTrip.status === 'enroute' ? '#1d4ed8' : '#6b7280',
                border: 'none',
                borderRadius: '20px',
                padding: '8px 12px',
                fontSize: '12px',
                fontWeight: '600',
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px'
              }}>
                <Route size={14} />
                <span>En Route</span>
              </div>
            </div>

            {currentTrip.status !== 'completed' && (
              <button
                onClick={handleTripAction}
                style={{
                  width: '100%',
                  background: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                {currentTrip.status === 'pickup' ? 'Picked Up Passenger' : 'Complete Trip'}
              </button>
            )}

            {currentTrip.status === 'completed' && (
              <div style={{ textAlign: 'center', color: '#16a34a' }}>
                <p style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>
                  ✅ Trip Completed! Earned {currentTrip.estimatedEarnings}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
