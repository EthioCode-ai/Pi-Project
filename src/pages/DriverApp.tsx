import React, { useState, useEffect, useRef } from 'react';

declare global {
  interface Window {
    google: any;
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

  useEffect(() => {
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
      .driver-app-container {
        max-width: 375px;
        margin: 0 auto;
        background: white;
        min-height: 100vh;
        position: relative;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        box-shadow: 0 0 20px rgba(0,0,0,0.1);
        overflow: hidden;
      }

      .driver-header {
        background: linear-gradient(135deg, #10b981, #059669);
        color: white;
        padding: 20px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        position: relative;
        z-index: 100;
        box-shadow: 0 2px 20px rgba(0,0,0,0.1);
      }

      .header-left {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .driver-avatar {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: rgba(255,255,255,0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        backdrop-filter: blur(10px);
      }

      .driver-info {
        flex: 1;
      }

      .driver-name {
        font-size: 16px;
        font-weight: 600;
        margin-bottom: 2px;
      }

      .driver-status {
        font-size: 12px;
        opacity: 0.9;
      }

      .header-actions {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .notification-btn {
        position: relative;
        background: rgba(255,255,255,0.2);
        border: none;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        cursor: pointer;
        backdrop-filter: blur(10px);
      }

      .notification-badge {
        position: absolute;
        top: -4px;
        right: -4px;
        background: #ef4444;
        color: white;
        border-radius: 50%;
        width: 18px;
        height: 18px;
        font-size: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 600;
      }

      .menu-btn {
        background: rgba(255,255,255,0.2);
        border: none;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        cursor: pointer;
        backdrop-filter: blur(10px);
      }

      .driver-status-card {
        margin: 16px;
        padding: 24px;
        border-radius: 16px;
        text-align: center;
        transition: all 0.3s ease;
        position: relative;
        overflow: hidden;
      }

      .status-online {
        background: linear-gradient(135deg, #dcfce7, #bbf7d0);
        border: 2px solid #16a34a;
        box-shadow: 0 8px 32px rgba(22, 163, 74, 0.2);
      }

      .status-offline {
        background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
        border: 2px solid #64748b;
      }

      .status-online::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 4px;
        background: linear-gradient(135deg, #16a34a, #10b981);
      }

      .status-indicator {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        margin-bottom: 20px;
      }

      .status-dot {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        animation: pulse 2s infinite;
        box-shadow: 0 0 0 0 rgba(22, 163, 74, 0.7);
      }

      .online-dot {
        background: #16a34a;
      }

      .offline-dot {
        background: #6b7280;
        animation: none;
      }

      .status-text {
        font-size: 20px;
        font-weight: 700;
        color: #166534;
        margin-bottom: 8px;
      }

      .status-offline .status-text {
        color: #374151;
      }

      .status-subtext {
        font-size: 14px;
        color: #64748b;
        margin-bottom: 20px;
      }

      .toggle-btn {
        padding: 16px 32px;
        border: none;
        border-radius: 50px;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        text-transform: uppercase;
        letter-spacing: 1px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
      }

      .toggle-online {
        background: linear-gradient(135deg, #ef4444, #dc2626);
        color: white;
      }

      .toggle-offline {
        background: linear-gradient(135deg, #10b981, #059669);
        color: white;
      }

      .toggle-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(0,0,0,0.3);
      }

      .earnings-section {
        margin: 16px;
      }

      .section-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 16px;
      }

      .section-title {
        font-size: 18px;
        font-weight: 600;
        color: #1f2937;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .view-all-btn {
        background: none;
        border: none;
        color: #3b82f6;
        font-size: 14px;
        cursor: pointer;
        text-decoration: underline;
        margin-left: auto;
      }

      .earnings-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
        margin-bottom: 16px;
      }

      .earning-card {
        background: linear-gradient(135deg, #f8fafc, #f1f5f9);
        border: 1px solid #e2e8f0;
        border-radius: 16px;
        padding: 20px;
        text-align: center;
        transition: all 0.3s ease;
        position: relative;
        overflow: hidden;
      }

      .earning-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 25px rgba(0,0,0,0.1);
        border-color: #3b82f6;
      }

      .earning-card::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: linear-gradient(135deg, #10b981, #059669);
      }

      .earning-label {
        font-size: 12px;
        color: #64748b;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-bottom: 8px;
        font-weight: 500;
      }

      .earning-value {
        font-size: 24px;
        font-weight: 700;
        color: #10b981;
        margin-bottom: 4px;
      }

      .earning-change {
        font-size: 11px;
        color: #10b981;
        font-weight: 500;
      }

      .driver-stats {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
      }

      .stat-card {
        background: white;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 16px;
        text-align: center;
        box-shadow: 0 2px 8px rgba(0,0,0,0.05);
      }

      .stat-icon {
        font-size: 20px;
        margin-bottom: 8px;
      }

      .stat-value {
        font-size: 18px;
        font-weight: 600;
        color: #1f2937;
        margin-bottom: 4px;
      }

      .stat-label {
        font-size: 12px;
        color: #64748b;
      }

      .driver-map-container {
        height: 250px;
        margin: 16px;
        border-radius: 16px;
        background: #e0f2fe;
        overflow: hidden;
        box-shadow: 0 4px 16px rgba(0,0,0,0.1);
        position: relative;
      }

      .map-overlay {
        position: absolute;
        top: 16px;
        right: 16px;
        z-index: 10;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .location-btn {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: white;
        border: none;
        box-shadow: 0 2px 12px rgba(0,0,0,0.15);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .location-btn:hover {
        transform: scale(1.1);
        box-shadow: 0 4px 16px rgba(0,0,0,0.2);
      }

      .online-indicator {
        background: rgba(16, 185, 129, 0.9);
        color: white;
        border-radius: 12px;
        padding: 8px 12px;
        font-size: 12px;
        font-weight: 600;
        backdrop-filter: blur(10px);
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .indicator-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: white;
        animation: pulse 2s infinite;
      }

      .ride-request-panel {
        position: fixed;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 375px;
        max-width: 100%;
        background: linear-gradient(135deg, #fef3c7, #fde68a);
        border: 2px solid #f59e0b;
        border-radius: 20px 20px 0 0;
        padding: 24px;
        box-shadow: 0 -8px 32px rgba(0,0,0,0.2);
        z-index: 1000;
        animation: slideUpBounce 0.5s ease-out;
      }

      .current-ride-panel {
        position: fixed;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 375px;
        max-width: 100%;
        background: linear-gradient(135deg, #dcfce7, #bbf7d0);
        border: 2px solid #16a34a;
        border-radius: 20px 20px 0 0;
        padding: 24px;
        box-shadow: 0 -8px 32px rgba(0,0,0,0.2);
        z-index: 1000;
      }

      .panel-header {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 20px;
      }

      .request-icon {
        font-size: 32px;
        animation: bounce 2s infinite;
      }

      .panel-title {
        font-size: 20px;
        font-weight: 700;
        color: #92400e;
        margin: 0;
      }

      .current-ride-panel .panel-title {
        color: #166534;
      }

      .request-timer {
        margin-left: auto;
        background: rgba(239, 68, 68, 0.1);
        color: #dc2626;
        padding: 8px 12px;
        border-radius: 20px;
        font-size: 14px;
        font-weight: 600;
      }

      .request-details {
        background: white;
        padding: 20px;
        border-radius: 16px;
        margin-bottom: 20px;
        box-shadow: 0 4px 16px rgba(0,0,0,0.1);
      }

      .detail-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
        padding-bottom: 12px;
        border-bottom: 1px solid #f1f5f9;
      }

      .detail-row:last-child {
        margin-bottom: 0;
        padding-bottom: 0;
        border-bottom: none;
      }

      .detail-label {
        font-size: 14px;
        font-weight: 500;
        color: #374151;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .detail-value {
        font-size: 14px;
        color: #1f2937;
        font-weight: 600;
      }

      .earnings-highlight {
        font-weight: 700;
        color: #10b981;
        font-size: 16px;
      }

      .distance-time {
        font-size: 12px;
        color: #64748b;
        margin-top: 2px;
      }

      .request-actions {
        display: flex;
        gap: 12px;
      }

      .action-btn {
        flex: 1;
        padding: 16px;
        border: none;
        border-radius: 16px;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
      }

      .accept-btn {
        background: linear-gradient(135deg, #10b981, #059669);
        color: white;
      }

      .decline-btn {
        background: linear-gradient(135deg, #ef4444, #dc2626);
        color: white;
      }

      .action-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(0,0,0,0.3);
      }

      .passenger-info {
        display: flex;
        align-items: center;
        gap: 16px;
        background: white;
        padding: 16px;
        border-radius: 16px;
        margin-bottom: 20px;
        box-shadow: 0 2px 12px rgba(0,0,0,0.1);
      }

      .passenger-avatar {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: linear-gradient(135deg, #3b82f6, #1d4ed8);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 20px;
        font-weight: bold;
        box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
      }

      .passenger-details {
        flex: 1;
      }

      .passenger-name {
        font-size: 18px;
        font-weight: 600;
        color: #1f2937;
        margin-bottom: 4px;
      }

      .passenger-rating {
        font-size: 14px;
        color: #64748b;
        margin-bottom: 4px;
      }

      .trip-earnings {
        font-size: 14px;
        color: #10b981;
        font-weight: 600;
      }

      .trip-progress {
        background: rgba(255,255,255,0.7);
        border-radius: 12px;
        padding: 16px;
        margin-bottom: 20px;
      }

      .progress-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
      }

      .trip-status {
        font-size: 16px;
        font-weight: 600;
        color: #166534;
      }

      .trip-timer {
        font-size: 14px;
        color: #64748b;
      }

      .progress-bar {
        width: 100%;
        height: 8px;
        background: rgba(255,255,255,0.5);
        border-radius: 4px;
        overflow: hidden;
        margin-bottom: 12px;
      }

      .progress-fill {
        height: 100%;
        background: linear-gradient(135deg, #16a34a, #10b981);
        border-radius: 4px;
        transition: width 0.5s ease;
      }

      .trip-steps {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .trip-step {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 14px;
      }

      .step-icon {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: #e5e7eb;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
      }

      .step-completed .step-icon {
        background: #10b981;
        color: white;
      }

      .step-active .step-icon {
        background: #f59e0b;
        color: white;
        animation: pulse 2s infinite;
      }

      .step-text {
        color: #374151;
      }

      .step-completed .step-text {
        color: #166534;
        font-weight: 500;
      }

      .trip-actions {
        display: flex;
        gap: 12px;
        margin-bottom: 16px;
      }

      .communication-btn {
        flex: 1;
        padding: 12px;
        border: none;
        border-radius: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
        font-size: 14px;
      }

      .call-btn {
        background: #3b82f6;
        color: white;
      }

      .message-btn {
        background: #8b5cf6;
        color: white;
      }

      .communication-btn:hover {
        transform: translateY(-2px);
      }

      .trip-btn {
        width: 100%;
        padding: 16px;
        border: none;
        border-radius: 16px;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        margin-bottom: 12px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        transition: all 0.3s ease;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
      }

      .start-trip-btn {
        background: linear-gradient(135deg, #10b981, #059669);
        color: white;
      }

      .complete-trip-btn {
        background: linear-gradient(135deg, #f59e0b, #d97706);
        color: white;
      }

      .trip-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(0,0,0,0.3);
      }

      .offline-message {
        padding: 60px 20px;
        text-align: center;
        color: #64748b;
      }

      .offline-icon {
        font-size: 80px;
        margin-bottom: 20px;
        opacity: 0.5;
      }

      .offline-title {
        font-size: 24px;
        font-weight: 600;
        color: #374151;
        margin-bottom: 8px;
      }

      .offline-subtitle {
        font-size: 16px;
        line-height: 1.5;
        max-width: 280px;
        margin: 0 auto;
      }

      .quick-actions {
        margin: 16px;
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
      }

      .quick-action-btn {
        background: white;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 16px;
        text-align: center;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .quick-action-btn:hover {
        border-color: #3b82f6;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      }

      .action-icon {
        font-size: 24px;
        margin-bottom: 8px;
      }

      .action-label {
        font-size: 14px;
        font-weight: 500;
        color: #374151;
      }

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

      @media (max-width: 375px) {
        .driver-app-container {
          max-width: 100%;
        }

        .ride-request-panel,
        .current-ride-panel {
          width: 100%;
        }
      }
    `;
    document.head.appendChild(styleSheet);

    initializeMap();
    requestLocation();
    loadEarnings();
    startNotificationSystem();

    if (isOnline) {
      startReceivingRideRequests();
    }

    return () => {
      document.head.removeChild(styleSheet);
    };
  }, [isOnline]);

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
      today: 0,
      thisWeek: 0,
      totalTrips: 0,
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

    if (currentLocation && map) {
      setTimeout(() => addCurrentLocationMarker(currentLocation), 100);
    }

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
    <div className="driver-app-container">
      {/* Header */}
      <div className="driver-header">
        <div className="header-left">
          <div className="driver-avatar">👤</div>
          <div className="driver-info">
            <div className="driver-name">John Driver</div>
            <div className="driver-status">
              {isOnline ? '🟢 Online & Available' : '⚫ Offline'}
            </div>
          </div>
        </div>
        <div className="header-actions">
          <button className="notification-btn">
            🔔
            <span className="notification-badge">{notifications.filter(n => !n.read).length}</span>
          </button>
          <button 
            className="menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Online Status Card */}
      <div className={`driver-status-card ${isOnline ? 'status-online' : 'status-offline'}`}>
        <div className="status-indicator">
          <div className={`status-dot ${isOnline ? 'online-dot' : 'offline-dot'}`} />
          <div>
            <div className="status-text">
              {isOnline ? 'You\'re Online!' : 'You\'re Offline'}
            </div>
            <div className="status-subtext">
              {isOnline ? 'Ready to receive ride requests' : 'Go online to start earning'}
            </div>
          </div>
        </div>
        <button
          onClick={toggleOnlineStatus}
          className={`toggle-btn ${isOnline ? 'toggle-online' : 'toggle-offline'}`}
        >
          {isOnline ? '🛑 Go Offline' : '🚀 Go Online'}
        </button>
      </div>

      {/* Earnings Section */}
      <div className="earnings-section">
        <div className="section-header">
          <h3 className="section-title">💰 Today's Earnings</h3>
          <button className="view-all-btn">View All</button>
        </div>

        <div className="earnings-grid">
          <div className="earning-card">
            <div className="earning-label">Today</div>
            <div className="earning-value">${earnings.today.toFixed(2)}</div>
            <div className="earning-change">+12% from yesterday</div>
          </div>
          <div className="earning-card">
            <div className="earning-label">This Week</div>
            <div className="earning-value">${earnings.thisWeek.toFixed(2)}</div>
            <div className="earning-change">+8% from last week</div>
          </div>
        </div>

        <div className="driver-stats">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-value">{earnings.totalTrips}</div>
            <div className="stat-label">Total Trips</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⭐</div>
            <div className="stat-value">{earnings.rating}</div>
            <div className="stat-label">Rating</div>
          </div>
        </div>
      </div>

      {/* Map Area */}
      <div className="driver-map-container">
        <div 
          ref={mapRef}
          style={{
            width: '100%',
            height: '100%'
          }}
        />
        <div className="map-overlay">
          <button 
            className="location-btn"
            onClick={() => {
              if (currentLocation && map) {
                map.setCenter(currentLocation);
                map.setZoom(16);
              }
            }}
          >
            🎯
          </button>
          {isOnline && (
            <div className="online-indicator">
              <div className="indicator-dot" />
              Available
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      {!currentRide && rideRequests.length === 0 && (
        <div className="quick-actions">
          <div className="quick-action-btn">
            <div className="action-icon">📊</div>
            <div className="action-label">Earnings</div>
          </div>
          <div className="quick-action-btn">
            <div className="action-icon">📍</div>
            <div className="action-label">Hot Zones</div>
          </div>
          <div className="quick-action-btn">
            <div className="action-icon">⚙️</div>
            <div className="action-label">Settings</div>
          </div>
          <div className="quick-action-btn">
            <div className="action-icon">💬</div>
            <div className="action-label">Support</div>
          </div>
        </div>
      )}

      {/* Ride Requests */}
      {rideRequests.length > 0 && (
        <div className="ride-request-panel">
          {rideRequests.map(request => (
            <div key={request.id}>
              <div className="panel-header">
                <div className="request-icon">🚨</div>
                <h3 className="panel-title">New Ride Request</h3>
                <div className="request-timer">30s</div>
              </div>

              <div className="request-details">
                <div className="detail-row">
                  <span className="detail-label">📍 Pickup</span>
                  <span className="detail-value">{request.pickup}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">🎯 Destination</span>
                  <span className="detail-value">{request.destination}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">📏 Trip Distance</span>
                  <div>
                    <div className="detail-value">{request.tripDistance}</div>
                    <div className="distance-time">{request.estimatedTime} estimated</div>
                  </div>
                </div>
                <div className="detail-row">
                  <span className="detail-label">👤 Passenger</span>
                  <div>
                    <div className="detail-value">{request.passengerName}</div>
                    <div className="distance-time">⭐ {request.rating} rating</div>
                  </div>
                </div>
                <div className="detail-row">
                  <span className="detail-label">💵 Estimated Earnings</span>
                  <span className="detail-value earnings-highlight">
                    ${request.estimatedEarnings.toFixed(2)}
                    {request.surgeMultiplier > 1 && (
                      <div className="distance-time">🔥 {request.surgeMultiplier}x surge</div>
                    )}
                  </span>
                </div>
              </div>

              <div className="request-actions">
                <button
                  onClick={() => acceptRide(request)}
                  className="action-btn accept-btn"
                >
                  ✅ Accept
                </button>
                <button
                  onClick={() => declineRide(request.id)}
                  className="action-btn decline-btn"
                >
                  ❌ Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Current Ride */}
      {currentRide && (
        <div className="current-ride-panel">
          <div className="panel-header">
            <div className="request-icon">🚗</div>
            <h3 className="panel-title">Current Trip</h3>
          </div>

          <div className="passenger-info">
            <div className="passenger-avatar">
              {currentRide.passengerName.split(' ').map((n: string) => n[0]).join('')}
            </div>
            <div className="passenger-details">
              <div className="passenger-name">{currentRide.passengerName}</div>
              <div className="passenger-rating">⭐ {currentRide.rating} • Regular passenger</div>
              <div className="trip-earnings">💵 ${currentRide.estimatedEarnings.toFixed(2)} trip</div>
            </div>
          </div>

          <div className="trip-progress">
            <div className="progress-header">
              <div className="trip-status">{getStepDisplayText(currentRide.step)}</div>
              <div className="trip-timer">12:34</div>
            </div>

            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${currentRide.progress}%` }}></div>
            </div>

            <div className="trip-steps">
              <div className={`trip-step ${currentRide.step === 'driving_to_pickup' || currentRide.step === 'arrived_at_pickup' || currentRide.step === 'in_progress' ? 'step-completed' : ''}`}>
                <div className="step-icon">{getStepIcon('driving_to_pickup', currentRide.step)}</div>
                <span className="step-text">Driving to pickup</span>
              </div>
              <div className={`trip-step ${currentRide.step === 'arrived_at_pickup' ? 'step-active' : currentRide.step === 'in_progress' ? 'step-completed' : ''}`}>
                <div className="step-icon">{getStepIcon('arrived_at_pickup', currentRide.step)}</div>
                <span className="step-text">Passenger pickup</span>
              </div>
              <div className={`trip-step ${currentRide.step === 'in_progress' ? 'step-active' : ''}`}>
                <div className="step-icon">{getStepIcon('in_progress', currentRide.step)}</div>
                <span className="step-text">Trip in progress</span>
              </div>
            </div>
          </div>

          <div className="trip-actions">
            <button className="communication-btn call-btn">📞 Call</button>
            <button className="communication-btn message-btn">💬 Message</button>
          </div>

          {currentRide.step === 'arrived_at_pickup' && (
            <button
              onClick={startTrip}
              className="trip-btn start-trip-btn"
            >
              🚀 Start Trip
            </button>
          )}

          {currentRide.step === 'in_progress' && (
            <button
              onClick={completeTrip}
              className="trip-btn complete-trip-btn"
            >
              🏁 Complete Trip
            </button>
          )}
        </div>
      )}

      {/* Offline Status */}
      {!isOnline && !currentRide && rideRequests.length === 0 && (
        <div className="offline-message">
          <div className="offline-icon">🚗💤</div>
          <h3 className="offline-title">You're offline</h3>
          <p className="offline-subtitle">Go online to start receiving ride requests and earning money!</p>
        </div>
      )}
    </div>
  );
}