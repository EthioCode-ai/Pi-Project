import React, { useState, useEffect, useRef } from 'react';

declare global {
  interface Window {
    google: any;
    initDriverMap: () => void; // Add initDriverMap to the global scope
  }
}

export default function DriverApp() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [currentLocation, setCurrentLocation] = useState<any>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [earnings, setEarnings] = useState({ today: 0, thisWeek: 0, totalTrips: 0, rating: 4.9 });
  const [currentRide, setCurrentRide] = useState<any>(null);
  const [rideRequests, setRideRequests] = useState<any[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [driverStats, setDriverStats] = useState({
    totalDistance: '2,847 mi',
    averageRating: 4.9,
    completionRate: '98%'
  });

  // Function to initialize the map, now globally accessible for the script callback
  const initializeMap = () => {
    if (!window.google || !mapRef.current) return;

    const mapOptions = {
      zoom: 15,
      center: { lat: 40.7128, lng: -74.0060 },
      styles: [
        {
          featureType: 'poi',
          elementType: 'labels',
          stylers: [{ visibility: 'off' }]
        },
        {
          featureType: 'transit',
          elementType: 'labels',
          stylers: [{ visibility: 'off' }]
        }
      ],
      disableDefaultUI: true,
      zoomControl: false,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false
    };

    const newMap = new window.google.maps.Map(mapRef.current, mapOptions);
    setMap(newMap);
  };

  useEffect(() => {
    // Load Google Maps API if not already loaded
    if (!window.google) {
      const script = document.createElement('script');
      // IMPORTANT: Replace 'YOUR_GOOGLE_MAPS_API_KEY' with your actual API key
      script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyCYJnVS_4EdeLrxACl4W5eTOCQiwgYTk28&libraries=places,geometry&callback=initDriverMap`;
      script.async = true;
      script.defer = true;
      // Assign the initializeMap function to the global scope for the callback
      window.initDriverMap = initializeMap;
      document.head.appendChild(script);
    } else {
      // If Google Maps API is already loaded, initialize the map directly
      initializeMap();
    }

    requestLocation();
    loadEarnings();
    startNotificationSystem();

    if (isOnline) {
      startReceivingRideRequests();
    }

    // Cleanup function to remove the script if necessary (optional, depends on lifecycle)
    return () => {
      // If the script was added, we might want to clean it up,
      // but typically for API scripts loaded once, this isn't strictly necessary
      // unless the component can be unmounted and re-mounted frequently.
      // For simplicity and common practice, we'll leave it without explicit removal here.
    };
  }, []); // Empty dependency array means this effect runs only once after the initial render

  // Re-request location and update marker if isOnline status changes
  useEffect(() => {
    if (currentLocation && map) {
      // Re-add marker to reflect online/offline status visually
      // A more robust solution would update the existing marker's icon
      map.setCenter(currentLocation); // Re-center map on status change
      addCurrentLocationMarker(currentLocation); // This will add a new marker, consider updating existing one
    }
  }, [isOnline]);


  const requestLocation = () => {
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
            addCurrentLocationMarker(location);
          }
        },
        (error) => {
          console.error('Error getting location:', error);
          const defaultLocation = { lat: 40.7128, lng: -74.0060 };
          setCurrentLocation(defaultLocation);
          if (map) {
            map.setCenter(defaultLocation);
            addCurrentLocationMarker(defaultLocation);
          }
        }
      );
    }
  };

  const addCurrentLocationMarker = (location: any) => {
    if (!map || !window.google) return;

    // Clear existing markers if any, or manage them properly
    // For simplicity, this adds a new marker each time. A better approach would be to store marker references
    // and update their position or icon.
    new window.google.maps.Marker({
      position: location,
      map: map,
      title: 'Your Location',
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 15,
        fillColor: isOnline ? '#10b981' : '#6b7280',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 3
      }
    });
  };

  const loadEarnings = () => {
    setEarnings({
      today: 127.50,
      thisWeek: 642.80,
      totalTrips: 89,
      rating: 4.9
    });
  };

  const startNotificationSystem = () => {
    setNotifications([
      {
        id: 1,
        icon: '🎉',
        title: 'Welcome bonus!',
        message: 'Complete 5 trips today for +$20',
        time: '5 min ago',
        read: false
      }
    ]);
  };

  const startReceivingRideRequests = () => {
    setTimeout(() => {
      if (isOnline && rideRequests.length === 0 && !currentRide) {
        const newRequest = {
          id: Date.now(),
          pickup: '123 Main St',
          destination: '456 Oak Ave',
          distance: '2.3 miles',
          estimatedEarnings: 8.50,
          passengerName: 'Sarah Johnson',
          rating: 4.8,
          estimatedTime: '12 min',
          tripDistance: '2.3 mi',
          surgeMultiplier: 1.2
        };
        setRideRequests([newRequest]);
      }
    }, 5000);
  };

  const acceptRide = (request: any) => {
    setCurrentRide({
      ...request,
      status: 'accepted',
      step: 'driving_to_pickup',
      progress: 25
    });
    setRideRequests([]);

    // Simulate trip progression
    setTimeout(() => {
      setCurrentRide((prev: any) => ({ 
        ...prev, 
        step: 'arrived_at_pickup',
        progress: 50 
      }));
    }, 8000);
  };

  const declineRide = (requestId: number) => {
    setRideRequests(prev => prev.filter(req => req.id !== requestId));
    if (isOnline) {
      setTimeout(() => startReceivingRideRequests(), 10000);
    }
  };

  const startTrip = () => {
    setCurrentRide((prev: any) => ({ 
      ...prev, 
      step: 'in_progress',
      progress: 75 
    }));
  };

  const completeTrip = () => {
    if (currentRide) {
      setEarnings(prev => ({
        ...prev,
        today: prev.today + currentRide.estimatedEarnings,
        thisWeek: prev.thisWeek + currentRide.estimatedEarnings,
        totalTrips: prev.totalTrips + 1
      }));
    }
    setCurrentRide(null);
    if (isOnline) {
      setTimeout(() => startReceivingRideRequests(), 3000);
    }
  };

  const toggleOnlineStatus = () => {
    setIsOnline(!isOnline);
    setRideRequests([]);
    setCurrentRide(null);

    // The marker update is now handled in the useEffect that depends on isOnline
    if (!isOnline) {
      // Going online
      setTimeout(() => startReceivingRideRequests(), 2000);
    }
  };

  const getStepDisplayText = (step: string) => {
    switch (step) {
      case 'driving_to_pickup':
        return 'Driving to pickup location';
      case 'arrived_at_pickup':
        return 'Arrived at pickup - waiting for passenger';
      case 'in_progress':
        return 'Trip in progress';
      default:
        return 'Processing...';
    }
  };

  const getStepIcon = (step: string, currentStep: string) => {
    if (step === 'driving_to_pickup') {
      return currentStep === 'driving_to_pickup' ? '🚗' : currentStep === 'arrived_at_pickup' || currentStep === 'in_progress' ? '✅' : '⭕';
    }
    if (step === 'arrived_at_pickup') {
      return currentStep === 'arrived_at_pickup' ? '📍' : currentStep === 'in_progress' ? '✅' : '⭕';
    }
    if (step === 'in_progress') {
      return currentStep === 'in_progress' ? '🎯' : '⭕';
    }
    return '⭕';
  };

  return (
    <div style={{
      maxWidth: '375px',
      margin: '0 auto',
      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      minHeight: '100vh',
      position: 'relative',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      boxShadow: '0 0 20px rgba(0,0,0,0.3)',
      overflow: 'hidden'
    }}>
      {/* Enhanced Header */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))',
        backdropFilter: 'blur(20px)',
        color: 'white',
        padding: '20px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative',
        zIndex: 100,
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '16px',
            backdropFilter: 'blur(10px)'
          }}>
            👤
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '2px' }}>
              John Driver
            </div>
            <div style={{ fontSize: '12px', opacity: 0.9 }}>
              {isOnline ? '🟢 Online & Available' : '⚫ Offline'}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button style={{
            position: 'relative',
            background: 'rgba(255,255,255,0.2)',
            border: 'none',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '16px',
            cursor: 'pointer',
            backdropFilter: 'blur(10px)'
          }}>
            🔔
            <span style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              background: '#ef4444',
              color: 'white',
              borderRadius: '50%',
              width: '18px',
              height: '18px',
              fontSize: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '600'
            }}>
              {notifications.filter(n => !n.read).length}
            </span>
          </button>
          <button 
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              cursor: 'pointer',
              backdropFilter: 'blur(10px)'
            }}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Enhanced Online Status Card */}
      <div style={{
        margin: '16px',
        padding: '24px',
        borderRadius: '20px',
        textAlign: 'center',
        transition: 'all 0.3s ease',
        position: 'relative',
        overflow: 'hidden',
        background: isOnline ? 
          'linear-gradient(135deg, rgba(220, 252, 231, 0.9), rgba(187, 247, 208, 0.9))' : 
          'linear-gradient(135deg, rgba(241, 245, 249, 0.9), rgba(226, 232, 240, 0.9))',
        border: isOnline ? '2px solid #16a34a' : '2px solid #64748b',
        boxShadow: isOnline ? 
          '0 8px 32px rgba(22, 163, 74, 0.2)' : 
          '0 8px 32px rgba(0,0,0,0.1)',
        backdropFilter: 'blur(20px)'
      }}>
        {isOnline && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: 'linear-gradient(135deg, #16a34a, #10b981)'
          }} />
        )}

        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          marginBottom: '20px'
        }}>
          <div style={{
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            background: isOnline ? '#16a34a' : '#6b7280',
            animation: isOnline ? 'pulse 2s infinite' : 'none',
            boxShadow: isOnline ? '0 0 0 0 rgba(22, 163, 74, 0.7)' : 'none'
          }} />
          <div>
            <div style={{
              fontSize: '20px',
              fontWeight: '700',
              color: isOnline ? '#166534' : '#374151',
              marginBottom: '8px'
            }}>
              {isOnline ? 'You\'re Online!' : 'You\'re Offline'}
            </div>
            <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '20px' }}>
              {isOnline ? 'Ready to receive ride requests' : 'Go online to start earning'}
            </div>
          </div>
        </div>

        <button
          onClick={toggleOnlineStatus}
          style={{
            padding: '16px 32px',
            border: 'none',
            borderRadius: '50px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
            background: isOnline ? 
              'linear-gradient(135deg, #ef4444, #dc2626)' : 
              'linear-gradient(135deg, #10b981, #059669)',
            color: 'white'
          }}
        >
          {isOnline ? '🛑 Go Offline' : '🚀 Go Online'}
        </button>
      </div>

      {/* Enhanced Earnings Section */}
      <div style={{ margin: '16px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px'
        }}>
          <h3 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            margin: 0
          }}>
            💰 Today's Earnings
          </h3>
          <button style={{
            background: 'none',
            border: 'none',
            color: 'rgba(255,255,255,0.8)',
            fontSize: '14px',
            cursor: 'pointer',
            textDecoration: 'underline'
          }}>
            View All
          </button>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '12px',
          marginBottom: '16px'
        }}>
          {[
            { label: 'Today', value: `$${earnings.today.toFixed(2)}`, change: '+12% from yesterday' },
            { label: 'This Week', value: `$${earnings.thisWeek.toFixed(2)}`, change: '+8% from last week' }
          ].map(earning => (
            <div key={earning.label} style={{
              background: 'linear-gradient(135deg, rgba(248, 250, 252, 0.95), rgba(241, 245, 249, 0.9))',
              border: '1px solid rgba(226, 232, 240, 0.5)',
              borderRadius: '16px',
              padding: '20px',
              textAlign: 'center',
              transition: 'all 0.3s ease',
              position: 'relative',
              overflow: 'hidden',
              backdropFilter: 'blur(20px)'
            }}>
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '3px',
                background: 'linear-gradient(135deg, #10b981, #059669)'
              }} />
              <div style={{
                fontSize: '12px',
                color: '#64748b',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '8px',
                fontWeight: '500'
              }}>
                {earning.label}
              </div>
              <div style={{
                fontSize: '24px',
                fontWeight: '700',
                color: '#10b981',
                marginBottom: '4px'
              }}>
                {earning.value}
              </div>
              <div style={{ fontSize: '11px', color: '#10b981', fontWeight: '500' }}>
                {earning.change}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
          {[
            { icon: '📊', value: earnings.totalTrips, label: 'Total Trips' },
            { icon: '⭐', value: earnings.rating, label: 'Rating' }
          ].map(stat => (
            <div key={stat.label} style={{
              background: 'rgba(255,255,255,0.95)',
              border: '1px solid rgba(226, 232, 240, 0.5)',
              borderRadius: '12px',
              padding: '16px',
              textAlign: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              backdropFilter: 'blur(20px)'
            }}>
              <div style={{ fontSize: '20px', marginBottom: '8px' }}>{stat.icon}</div>
              <div style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', marginBottom: '4px' }}>
                {stat.value}
              </div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Enhanced Map Area */}
      <div style={{
        height: '280px',
        margin: '16px',
        borderRadius: '20px',
        background: '#0f172a',
        overflow: 'hidden',
        boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
        position: 'relative',
        border: '2px solid rgba(255,255,255,0.1)'
      }}>
        <div 
          ref={mapRef}
          style={{
            width: '100%',
            height: '100%'
          }}
        />
        <div style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          <button 
            onClick={() => {
              if (currentLocation && map) {
                map.setCenter(currentLocation);
                map.setZoom(16);
              }
            }}
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.9)',
              border: 'none',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              backdropFilter: 'blur(10px)'
            }}
          >
            🎯
          </button>
          {isOnline && (
            <div style={{
              background: 'rgba(16, 185, 129, 0.9)',
              color: 'white',
              borderRadius: '12px',
              padding: '8px 12px',
              fontSize: '12px',
              fontWeight: '600',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <div style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: 'white',
                animation: 'pulse 2s infinite'
              }} />
              Available
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      {!currentRide && rideRequests.length === 0 && (
        <div style={{
          margin: '16px',
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '12px'
        }}>
          {[
            { icon: '📊', label: 'Earnings' },
            { icon: '📍', label: 'Hot Zones' },
            { icon: '⚙️', label: 'Settings' },
            { icon: '💬', label: 'Support' }
          ].map(action => (
            <div key={action.label} style={{
              background: 'rgba(255,255,255,0.95)',
              border: '1px solid rgba(226, 232, 240, 0.5)',
              borderRadius: '12px',
              padding: '16px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              backdropFilter: 'blur(20px)'
            }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>{action.icon}</div>
              <div style={{ fontSize: '14px', fontWeight: '500', color: '#374151' }}>
                {action.label}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Enhanced Ride Requests */}
      {rideRequests.length > 0 && (
        <div style={{
          position: 'fixed',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '375px',
          maxWidth: '100%',
          background: 'linear-gradient(135deg, rgba(254, 243, 199, 0.95), rgba(253, 230, 138, 0.9))',
          border: '2px solid #f59e0b',
          borderRadius: '20px 20px 0 0',
          padding: '24px',
          boxShadow: '0 -8px 32px rgba(0,0,0,0.2)',
          zIndex: 1000,
          animation: 'slideUpBounce 0.5s ease-out',
          backdropFilter: 'blur(20px)'
        }}>
          {rideRequests.map(request => (
            <div key={request.id}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                <div style={{ fontSize: '32px', animation: 'bounce 2s infinite' }}>🚨</div>
                <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#92400e', margin: 0 }}>
                  New Ride Request
                </h3>
                <div style={{
                  marginLeft: 'auto',
                  background: 'rgba(239, 68, 68, 0.1)',
                  color: '#dc2626',
                  padding: '8px 12px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '600'
                }}>
                  30s
                </div>
              </div>

              <div style={{
                background: 'rgba(255,255,255,0.9)',
                padding: '20px',
                borderRadius: '16px',
                marginBottom: '20px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                backdropFilter: 'blur(20px)'
              }}>
                {[
                  { label: '📍 Pickup', value: request.pickup },
                  { label: '🎯 Destination', value: request.destination },
                  { label: '📏 Trip Distance', value: request.tripDistance, extra: request.estimatedTime + ' estimated' },
                  { label: '👤 Passenger', value: request.passengerName, extra: `⭐ ${request.rating} rating` },
                  { label: '💵 Estimated Earnings', value: `$${request.estimatedEarnings.toFixed(2)}`, highlight: true, extra: request.surgeMultiplier > 1 ? `🔥 ${request.surgeMultiplier}x surge` : null }
                ].map(detail => (
                  <div key={detail.label} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '12px',
                    paddingBottom: '12px',
                    borderBottom: '1px solid #f1f5f9'
                  }}>
                    <span style={{ fontSize: '14px', fontWeight: '500', color: '#374151' }}>
                      {detail.label}
                    </span>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{
                        fontSize: detail.highlight ? '16px' : '14px',
                        color: detail.highlight ? '#10b981' : '#1f2937',
                        fontWeight: detail.highlight ? '700' : '600'
                      }}>
                        {detail.value}
                      </span>
                      {detail.extra && (
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                          {detail.extra}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={() => acceptRide(request)}
                  style={{
                    flex: 1,
                    padding: '16px',
                    border: 'none',
                    borderRadius: '16px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                    background: 'linear-gradient(135deg, #10b981, #059669)',
                    color: 'white'
                  }}
                >
                  ✅ Accept
                </button>
                <button
                  onClick={() => declineRide(request.id)}
                  style={{
                    flex: 1,
                    padding: '16px',
                    border: 'none',
                    borderRadius: '16px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                    background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                    color: 'white'
                  }}
                >
                  ❌ Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Enhanced Current Ride */}
      {currentRide && (
        <div style={{
          position: 'fixed',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '375px',
          maxWidth: '100%',
          background: 'linear-gradient(135deg, rgba(220, 252, 231, 0.95), rgba(187, 247, 208, 0.9))',
          border: '2px solid #16a34a',
          borderRadius: '20px 20px 0 0',
          padding: '24px',
          boxShadow: '0 -8px 32px rgba(0,0,0,0.2)',
          zIndex: 1000,
          backdropFilter: 'blur(20px)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
            <div style={{ fontSize: '32px' }}>🚗</div>
            <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#166534', margin: 0 }}>
              Current Trip
            </h3>
          </div>

          <div style={{
            background: 'rgba(255,255,255,0.9)',
            padding: '16px',
            borderRadius: '16px',
            marginBottom: '20px',
            boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
            backdropFilter: 'blur(20px)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '20px',
                fontWeight: 'bold',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
              }}>
                {currentRide.passengerName.split(' ').map((n: string) => n[0]).join('')}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', marginBottom: '4px' }}>
                  {currentRide.passengerName}
                </div>
                <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>
                  ⭐ {currentRide.rating} • Regular passenger
                </div>
                <div style={{ fontSize: '14px', color: '#10b981', fontWeight: '600' }}>
                  💵 ${currentRide.estimatedEarnings.toFixed(2)} trip
                </div>
              </div>
            </div>
          </div>

          <div style={{
            background: 'rgba(255,255,255,0.7)',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '20px'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px'
            }}>
              <div style={{ fontSize: '16px', fontWeight: '600', color: '#166534' }}>
                {getStepDisplayText(currentRide.step)}
              </div>
              <div style={{ fontSize: '14px', color: '#64748b' }}>12:34</div>
            </div>

            <div style={{
              width: '100%',
              height: '8px',
              background: 'rgba(255,255,255,0.5)',
              borderRadius: '4px',
              overflow: 'hidden',
              marginBottom: '12px'
            }}>
              <div style={{
                height: '100%',
                background: 'linear-gradient(135deg, #16a34a, #10b981)',
                borderRadius: '4px',
                transition: 'width 0.5s ease',
                width: `${currentRide.progress}%`
              }} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                { step: 'driving_to_pickup', text: 'Driving to pickup' },
                { step: 'arrived_at_pickup', text: 'Passenger pickup' },
                { step: 'in_progress', text: 'Trip in progress' }
              ].map(item => (
                <div key={item.step} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  fontSize: '14px',
                  color: currentRide.step === item.step ? '#166534' : '#374151',
                  fontWeight: currentRide.step === item.step ? '500' : 'normal'
                }}>
                  <div style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: currentRide.step === item.step ? '#10b981' : '#e5e7eb',
                    color: currentRide.step === item.step ? 'white' : '#6b7280',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    animation: currentRide.step === item.step ? 'pulse 2s infinite' : 'none'
                  }}>
                    {getStepIcon(item.step, currentRide.step)}
                  </div>
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
            <button style={{
              flex: 1,
              padding: '12px',
              border: 'none',
              borderRadius: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontSize: '14px',
              background: '#3b82f6',
              color: 'white'
            }}>
              📞 Call
            </button>
            <button style={{
              flex: 1,
              padding: '12px',
              border: 'none',
              borderRadius: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontSize: '14px',
              background: '#8b5cf6',
              color: 'white'
            }}>
              💬 Message
            </button>
          </div>

          {currentRide.step === 'arrived_at_pickup' && (
            <button
              onClick={startTrip}
              style={{
                width: '100%',
                padding: '16px',
                border: 'none',
                borderRadius: '16px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                marginBottom: '12px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: 'white'
              }}
            >
              🚀 Start Trip
            </button>
          )}

          {currentRide.step === 'in_progress' && (
            <button
              onClick={completeTrip}
              style={{
                width: '100%',
                padding: '16px',
                border: 'none',
                borderRadius: '16px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                marginBottom: '12px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                color: 'white'
              }}
            >
              🏁 Complete Trip
            </button>
          )}
        </div>
      )}

      {/* Offline Status */}
      {!isOnline && !currentRide && rideRequests.length === 0 && (
        <div style={{
          padding: '60px 20px',
          textAlign: 'center',
          color: 'rgba(255,255,255,0.8)'
        }}>
          <div style={{ fontSize: '80px', marginBottom: '20px', opacity: 0.5 }}>🚗💤</div>
          <h3 style={{ fontSize: '24px', fontWeight: '600', color: 'white', marginBottom: '8px' }}>
            You're offline
          </h3>
          <p style={{
            fontSize: '16px',
            lineHeight: 1.5,
            maxWidth: '280px',
            margin: '0 auto',
            opacity: 0.8
          }}>
            Go online to start receiving ride requests and earning money!
          </p>
        </div>
      )}

      <style>{`
        @keyframes slideUpBounce {
          0% { 
            transform: translateX(-50%) translateY(100%); 
            opacity: 0; 
          }
          70% { 
            transform: translateX(-50%) translateY(-10px); 
          }
          100% { 
            transform: translateX(-50%) translateY(0); 
            opacity: 1; 
          }
        }

        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
          60% { transform: translateY(-5px); }
        }

        @keyframes pulse {
          0%, 100% { 
            opacity: 1;
            transform: scale(1);
          }
          50% { 
            opacity: 0.7;
            transform: scale(0.95);
          }
        }
      `}</style>
    </div>
  );
}