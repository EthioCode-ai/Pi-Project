
import React, { useState, useEffect } from 'react';

declare global {
  interface Window {
    google: any;
  }
}

export default function RiderApp() {
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number} | null>(null);
  const [map, setMap] = useState<any>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [currentRide, setCurrentRide] = useState<any>(null);

  useEffect(() => {
    // Load Google Maps
    const script = document.createElement('script');
    script.src = 'https://maps.googleapis.com/maps/api/js?key=AIzaSyCYJnVS_4EdeLrxACl4W5eTOCQiwgYTk28&libraries=places,geometry';
    script.async = true;
    script.onload = initMap;
    document.head.appendChild(script);

    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setCurrentLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      });
    }

    return () => {
      document.head.removeChild(script);
    };
  }, []);

  const initMap = () => {
    if (window.google && currentLocation) {
      const mapInstance = new window.google.maps.Map(document.getElementById('rider-map'), {
        center: currentLocation,
        zoom: 15,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ]
      });
      setMap(mapInstance);

      // Add current location marker
      new window.google.maps.Marker({
        position: currentLocation,
        map: mapInstance,
        title: 'Your Location',
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
              <circle cx="10" cy="10" r="8" fill="#3b82f6" stroke="white" stroke-width="2"/>
            </svg>
          `),
          scaledSize: new window.google.maps.Size(20, 20)
        }
      });

      // Add some nearby driver markers
      const drivers = [
        { lat: currentLocation.lat + 0.001, lng: currentLocation.lng + 0.001 },
        { lat: currentLocation.lat - 0.002, lng: currentLocation.lng + 0.003 },
        { lat: currentLocation.lat + 0.003, lng: currentLocation.lng - 0.002 }
      ];

      drivers.forEach((driver, index) => {
        new window.google.maps.Marker({
          position: driver,
          map: mapInstance,
          title: `Driver ${index + 1}`,
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" fill="#10b981" stroke="white" stroke-width="2"/>
                <text x="12" y="16" text-anchor="middle" fill="white" font-size="12" font-weight="bold">🚗</text>
              </svg>
            `),
            scaledSize: new window.google.maps.Size(24, 24)
          }
        });
      });
    }
  };

  useEffect(() => {
    if (map && currentLocation) {
      initMap();
    }
  }, [map, currentLocation]);

  const handleBookRide = () => {
    setIsBooking(true);
    setTimeout(() => {
      setIsBooking(false);
      setCurrentRide({
        id: 'RIDE123',
        driver: 'John Doe',
        vehicle: 'Toyota Camry',
        plate: 'ABC-123',
        eta: '5 min',
        status: 'arriving'
      });
    }, 2000);
  };

  return (
    <div style={{ 
      maxWidth: '400px', 
      margin: '0 auto', 
      background: 'white', 
      minHeight: '100vh',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '20px',
        textAlign: 'center'
      }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>RideShare</h1>
        <p style={{ margin: '5px 0 0 0', opacity: 0.9 }}>Book your ride</p>
      </div>

      {/* Map */}
      <div style={{ height: '300px', position: 'relative' }}>
        <div id="rider-map" style={{ width: '100%', height: '100%' }}></div>
        {currentLocation && (
          <div style={{
            position: 'absolute',
            top: '16px',
            left: '16px',
            background: 'rgba(255,255,255,0.95)',
            padding: '8px 12px',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '600'
          }}>
            📍 Current Location
          </div>
        )}
      </div>

      {/* Ride Options */}
      {!currentRide && (
        <div style={{ padding: '20px' }}>
          <h3 style={{ marginBottom: '16px', color: '#1e293b' }}>Choose your ride</h3>
          
          <div style={{ marginBottom: '12px' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '16px',
              border: '2px solid #e2e8f0',
              borderRadius: '12px',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
            onMouseOut={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '24px' }}>🚗</span>
                <div>
                  <div style={{ fontWeight: '600', color: '#1e293b' }}>RideShare</div>
                  <div style={{ fontSize: '14px', color: '#64748b' }}>Affordable, everyday rides</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: '700', color: '#1e293b' }}>$12.50</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>5 min away</div>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '16px',
              border: '2px solid #e2e8f0',
              borderRadius: '12px',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
            onMouseOut={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '24px' }}>🚙</span>
                <div>
                  <div style={{ fontWeight: '600', color: '#1e293b' }}>RideShare XL</div>
                  <div style={{ fontSize: '14px', color: '#64748b' }}>Extra space for groups</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: '700', color: '#1e293b' }}>$18.75</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>3 min away</div>
              </div>
            </div>
          </div>

          <button
            onClick={handleBookRide}
            disabled={isBooking}
            style={{
              width: '100%',
              background: isBooking ? '#94a3b8' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              padding: '16px',
              fontSize: '18px',
              fontWeight: '600',
              cursor: isBooking ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s'
            }}
          >
            {isBooking ? 'Booking...' : 'Book RideShare'}
          </button>
        </div>
      )}

      {/* Active Ride */}
      {currentRide && (
        <div style={{ padding: '20px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: 'white',
            padding: '20px',
            borderRadius: '12px',
            marginBottom: '16px'
          }}>
            <h3 style={{ margin: '0 0 8px 0' }}>Your driver is arriving</h3>
            <div style={{ fontSize: '14px', opacity: 0.9 }}>
              {currentRide.driver} • {currentRide.vehicle} • {currentRide.plate}
            </div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', marginTop: '8px' }}>
              {currentRide.eta}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button style={{
              flex: 1,
              background: '#f1f5f9',
              color: '#475569',
              border: 'none',
              borderRadius: '8px',
              padding: '12px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}>
              💬 Message
            </button>
            <button style={{
              flex: 1,
              background: '#f1f5f9',
              color: '#475569',
              border: 'none',
              borderRadius: '8px',
              padding: '12px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}>
              📞 Call
            </button>
          </div>

          <button
            onClick={() => setCurrentRide(null)}
            style={{
              width: '100%',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '12px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              marginTop: '16px'
            }}
          >
            Cancel Ride
          </button>
        </div>
      )}
    </div>
  );
}
