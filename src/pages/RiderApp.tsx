
import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Clock, Star, CreditCard, User, Menu, X } from 'lucide-react';

export default function RiderApp() {
  const [currentLocation, setCurrentLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [rideStep, setRideStep] = useState('booking'); // booking, waiting, riding, completed
  const [estimatedTime, setEstimatedTime] = useState('');
  const [estimatedPrice, setEstimatedPrice] = useState('');
  const [driver, setDriver] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    // Get current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setCurrentLocation(`${position.coords.latitude}, ${position.coords.longitude}`);
      });
    }
  }, []);

  const handleBookRide = () => {
    setRideStep('waiting');
    setEstimatedTime('3-5 min');
    setEstimatedPrice('$12.50');
    
    // Simulate finding a driver
    setTimeout(() => {
      setDriver({
        name: 'John Smith',
        rating: 4.8,
        car: 'Honda Civic',
        plate: 'ABC-123',
        photo: '👨‍💼'
      });
      setRideStep('riding');
    }, 3000);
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
        background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
        color: 'white',
        padding: '20px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <h1 style={{ fontSize: '20px', fontWeight: '600', margin: 0 }}>RideShare</h1>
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
              <Clock size={16} />
              <span>Ride History</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px' }}>
              <CreditCard size={16} />
              <span>Payment</span>
            </div>
          </div>
        </div>
      )}

      {/* Map Area */}
      <div style={{
        height: '300px',
        background: 'linear-gradient(45deg, #e0f2fe, #b3e5fc)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '16px',
        borderRadius: '12px',
        position: 'relative'
      }}>
        <div style={{
          textAlign: 'center',
          color: '#0277bd'
        }}>
          <MapPin size={48} />
          <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>Interactive Map</p>
        </div>
        
        {driver && rideStep === 'riding' && (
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
            🚗 Driver approaching
          </div>
        )}
      </div>

      {/* Booking Form */}
      {rideStep === 'booking' && (
        <div style={{ padding: '16px' }}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>
              From
            </label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '12px'
            }}>
              <MapPin size={16} style={{ color: '#3b82f6', marginRight: '8px' }} />
              <input
                type="text"
                value={currentLocation}
                onChange={(e) => setCurrentLocation(e.target.value)}
                placeholder="Current location"
                style={{
                  border: 'none',
                  background: 'none',
                  outline: 'none',
                  width: '100%',
                  fontSize: '14px'
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>
              To
            </label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '12px'
            }}>
              <Navigation size={16} style={{ color: '#ef4444', marginRight: '8px' }} />
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Where to?"
                style={{
                  border: 'none',
                  background: 'none',
                  outline: 'none',
                  width: '100%',
                  fontSize: '14px'
                }}
              />
            </div>
          </div>

          <button
            onClick={handleBookRide}
            disabled={!destination}
            style={{
              width: '100%',
              background: destination ? 'linear-gradient(135deg, #3b82f6, #1d4ed8)' : '#9ca3af',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              padding: '16px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: destination ? 'pointer' : 'not-allowed'
            }}
          >
            Book Ride
          </button>
        </div>
      )}

      {/* Waiting for Driver */}
      {rideStep === 'waiting' && (
        <div style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{
            background: '#fef3c7',
            border: '1px solid #fbbf24',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '16px'
          }}>
            <Clock size={32} style={{ color: '#f59e0b', marginBottom: '8px' }} />
            <h3 style={{ margin: '0 0 8px 0', fontSize: '18px' }}>Finding your driver...</h3>
            <p style={{ margin: 0, color: '#92400e' }}>Estimated wait: {estimatedTime}</p>
            <p style={{ margin: '8px 0 0 0', fontSize: '16px', fontWeight: '600' }}>
              Estimated price: {estimatedPrice}
            </p>
          </div>
          
          <button
            onClick={() => setRideStep('booking')}
            style={{
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '12px 24px',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            Cancel Ride
          </button>
        </div>
      )}

      {/* Active Ride */}
      {rideStep === 'riding' && driver && (
        <div style={{ padding: '16px' }}>
          <div style={{
            background: '#dcfce7',
            border: '1px solid #16a34a',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '16px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ fontSize: '24px', marginRight: '12px' }}>{driver.photo}</div>
              <div>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '16px' }}>{driver.name}</h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Star size={12} style={{ color: '#fbbf24', fill: '#fbbf24' }} />
                  <span style={{ fontSize: '12px' }}>{driver.rating}</span>
                </div>
              </div>
            </div>
            <p style={{ margin: '0 0 8px 0', fontSize: '14px' }}>
              {driver.car} • {driver.plate}
            </p>
            <p style={{ margin: 0, fontSize: '14px', color: '#166534' }}>
              Driver is on the way
            </p>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button style={{
              flex: 1,
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '12px',
              fontSize: '14px',
              cursor: 'pointer'
            }}>
              📞 Call
            </button>
            <button style={{
              flex: 1,
              background: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '12px',
              fontSize: '14px',
              cursor: 'pointer'
            }}>
              💬 Message
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
