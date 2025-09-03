import React, { useRef, useEffect, useState } from 'react';
import {
  Users,
  Car,
  DollarSign,
  TrendingUp,
  MapPin,
  Clock,
  Star,
  Navigation,
  Eye,
  EyeOff
} from 'lucide-react';
import QRCodeGenerator from '../components/QRCodeGenerator';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

declare global {
  interface Window {
    google: any;
    initDashboardMap: () => void;
  }
}

interface Market {
  id: string;
  city: string;
  state: string;
  center: { lat: number; lng: number };
  zoom: number;
  radius: number;
  timezone: string;
}

const Dashboard: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [showDrivers, setShowDrivers] = useState(true);
  const [showRiders, setShowRiders] = useState(true);
  const [availableMarkets, setAvailableMarkets] = useState<Market[]>([]);
  const [selectedMarket, setSelectedMarket] = useState<Market | null>(null);
  const [marketRadius, setMarketRadius] = useState(15);

  // Initialize markets
  useEffect(() => {
    try {
      const markets: Market[] = [
        {
          id: 'bentonville',
          city: 'Bentonville',
          state: 'AR',
          center: { lat: 36.3729, lng: -94.2088 },
          zoom: 12,
          radius: 15,
          timezone: 'America/Chicago'
        },
        {
          id: 'fayetteville',
          city: 'Fayetteville',
          state: 'AR',
          center: { lat: 36.0625, lng: -94.1574 },
          zoom: 12,
          radius: 20,
          timezone: 'America/Chicago'
        },
        {
          id: 'rogers',
          city: 'Rogers',
          state: 'AR',
          center: { lat: 36.3320, lng: -94.1185 },
          zoom: 12,
          radius: 15,
          timezone: 'America/Chicago'
        }
      ];

      setAvailableMarkets(markets);
      setSelectedMarket(markets[0]);
    } catch (error) {
      console.error('Error loading markets:', error);
      // Set fallback market
      const fallbackMarket: Market = {
        id: 'default',
        city: 'Default',
        state: 'Location',
        center: { lat: 36.3729, lng: -94.2088 },
        zoom: 12,
        radius: 15,
        timezone: 'America/Chicago'
      };
      setAvailableMarkets([fallbackMarket]);
      setSelectedMarket(fallbackMarket);
    }
  }, []);

  // Load Google Maps with error handling
  useEffect(() => {
    const loadGoogleMaps = async () => {
      try {
        // Check if Google Maps is already loaded
        if (window.google && window.google.maps) {
          console.log('Google Maps already available');
          initializeMap();
          return;
        }

        // Set timeout to show placeholder after 3 seconds
        const timeout = setTimeout(() => {
          console.log('Google Maps loading timeout - showing placeholder');
          setMapError('Map service temporarily unavailable');
          setIsMapLoaded(false);
        }, 3000);

        // Try to detect if Google Maps becomes available
        const checkGoogleMaps = setInterval(() => {
          if (window.google && window.google.maps) {
            clearTimeout(timeout);
            clearInterval(checkGoogleMaps);
            console.log('Google Maps detected - initializing');
            initializeMap();
          }
        }, 500);

        // Clean up after 10 seconds
        setTimeout(() => {
          clearInterval(checkGoogleMaps);
          clearTimeout(timeout);
          if (!isMapLoaded) {
            setMapError('Map service unavailable - using demo mode');
          }
        }, 10000);

      } catch (error) {
        console.error('Error loading Google Maps:', error);
        setMapError('Failed to load Google Maps');
      }
    };

    loadGoogleMaps();
  }, []);

  // Initialize map when Google Maps is available
  const initializeMap = () => {
    if (!mapRef.current) {
      console.warn('Map container not ready');
      return;
    }

    if (!window.google || !window.google.maps) {
      console.warn('Google Maps not available');
      setMapError('Google Maps not loaded');
      return;
    }

    if (!selectedMarket) {
      console.warn('No market selected');
      return;
    }

    try {
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        center: selectedMarket.center,
        zoom: selectedMarket.zoom,
        mapTypeId: 'roadmap',
        styles: [
          {
            "featureType": "poi",
            "elementType": "labels",
            "stylers": [{ "visibility": "off" }]
          }
        ],
        disableDefaultUI: true,
        zoomControl: true,
        mapTypeControl: true,
        gestureHandling: 'cooperative',
      });

      setMap(mapInstance);
      setIsMapLoaded(true);
      setMapError(null);
      console.log('Dashboard map initialized successfully');

    } catch (error) {
      console.error('Error initializing dashboard map:', error);
      setMapError('Failed to initialize map: ' + error.message);
      setIsMapLoaded(false);
    }
  };

  // Generate mock data
  const generateMockData = (market: Market) => {
    const drivers = [];
    const riders = [];

    for (let i = 0; i < 6; i++) {
      const angle = Math.random() * 2 * Math.PI;
      const radius = Math.random() * 0.02;
      drivers.push({
        id: `D${(i + 1).toString().padStart(3, '0')}`,
        name: `Driver ${i + 1}`,
        lat: market.center.lat + Math.cos(angle) * radius,
        lng: market.center.lng + Math.sin(angle) * radius,
        status: ['available', 'busy', 'offline'][Math.floor(Math.random() * 3)],
        rating: 4.6 + Math.random() * 0.4
      });
    }

    for (let i = 0; i < 4; i++) {
      const angle = Math.random() * 2 * Math.PI;
      const radius = Math.random() * 0.015;
      riders.push({
        id: `R${(i + 1).toString().padStart(3, '0')}`,
        name: `Rider ${i + 1}`,
        lat: market.center.lat + Math.cos(angle) * radius,
        lng: market.center.lng + Math.sin(angle) * radius,
        status: ['waiting', 'matched', 'riding'][Math.floor(Math.random() * 3)],
        destination: 'Local Destination'
      });
    }

    return { drivers, riders };
  };

  const mockData = selectedMarket ? generateMockData(selectedMarket) : { drivers: [], riders: [] };

  // Stats data
  const stats = [
    {
      title: 'Active Rides',
      value: '142',
      change: '+12% from yesterday',
      positive: true,
      icon: Car,
      color: '#3b82f6'
    },
    {
      title: 'Online Drivers',
      value: '89',
      change: '+5% from yesterday',
      positive: true,
      icon: Users,
      color: '#10b981'
    },
    {
      title: "Today's Revenue",
      value: '$2,840',
      change: '+18% from yesterday',
      positive: true,
      icon: DollarSign,
      color: '#f59e0b'
    },
    {
      title: 'Avg Fare',
      value: '$18.50',
      change: 'Base: $16.00',
      positive: true,
      icon: Clock,
      color: '#8b5cf6'
    }
  ];

  const chartData = [
    { time: '00:00', rides: 12 },
    { time: '04:00', rides: 8 },
    { time: '08:00', rides: 45 },
    { time: '12:00', rides: 78 },
    { time: '16:00', rides: 92 },
    { time: '20:00', rides: 67 },
    { time: '23:59', rides: 34 }
  ];

  const activities = [
    { id: 1, user: 'Driver D042', action: 'completed ride #1234', time: '2 min ago', avatar: 'D' },
    { id: 2, user: 'Rider R089', action: 'requested ride to Airport', time: '5 min ago', avatar: 'R' },
    { id: 3, user: 'Driver D021', action: 'went online', time: '8 min ago', avatar: 'D' },
    { id: 4, user: 'System', action: 'surge pricing activated in Downtown', time: '12 min ago', avatar: 'S' },
  ];

  return (
    <div>
      {/* Market Selector */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '20px',
        marginBottom: '24px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        border: '1px solid #e2e8f0'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr auto',
          gap: '20px',
          alignItems: 'end'
        }}>
          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '8px'
            }}>
              Select Market
            </label>
            <select
              value={selectedMarket?.id || ''}
              onChange={(e) => {
                const market = availableMarkets.find(m => m.id === e.target.value);
                if (market) setSelectedMarket(market);
              }}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid #e5e7eb',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '500',
                backgroundColor: 'white',
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              {availableMarkets.map(market => (
                <option key={market.id} value={market.id}>
                  {market.city}, {market.state}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '8px'
            }}>
              Service Radius: {marketRadius} miles
            </label>
            <input
              type="range"
              min="5"
              max="50"
              step="1"
              value={marketRadius}
              onChange={(e) => setMarketRadius(Number(e.target.value))}
              style={{
                width: '100%',
                height: '6px',
                borderRadius: '5px',
                background: '#e5e7eb',
                outline: 'none',
                cursor: 'pointer'
              }}
            />
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '12px',
              color: '#6b7280',
              marginTop: '4px'
            }}>
              <span>5 miles</span>
              <span>50 miles</span>
            </div>
          </div>

          <div style={{
            background: '#f8fafc',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Coverage Area</div>
            <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>
              {(Math.PI * marketRadius * marketRadius).toFixed(0)} mi²
            </div>
            <div style={{ fontSize: '11px', color: '#6b7280' }}>
              {selectedMarket?.timezone || 'N/A'}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Map Section */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '20px',
        marginBottom: '24px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        border: '1px solid #e2e8f0'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px'
        }}>
          <div>
            <h2 style={{
              fontSize: '20px',
              fontWeight: '700',
              color: '#1e293b',
              margin: '0 0 4px 0'
            }}>
              Live Activity Map
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#64748b',
              margin: 0
            }}>
              Real-time overview of riders and drivers in the trade area
            </p>
          </div>

          {/* Map Controls */}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              onClick={() => setShowDrivers(!showDrivers)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 12px',
                backgroundColor: showDrivers ? '#10b981' : '#f1f5f9',
                color: showDrivers ? 'white' : '#64748b',
                border: `2px solid ${showDrivers ? '#10b981' : '#e2e8f0'}`,
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {showDrivers ? <Eye size={14} /> : <EyeOff size={14} />}
              Drivers ({mockData.drivers.filter(d => d.status !== 'offline').length})
            </button>

            <button
              onClick={() => setShowRiders(!showRiders)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 12px',
                backgroundColor: showRiders ? '#3b82f6' : '#f1f5f9',
                color: showRiders ? 'white' : '#64748b',
                border: `2px solid ${showRiders ? '#3b82f6' : '#e2e8f0'}`,
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {showRiders ? <Eye size={14} /> : <EyeOff size={14} />}
              Riders ({mockData.riders.length})
            </button>
          </div>
        </div>

        {/* Map Container */}
        <div style={{
          height: '400px',
          position: 'relative',
          backgroundColor: '#f8fafc',
          borderRadius: '12px',
          border: '2px solid #e2e8f0',
          overflow: 'hidden'
        }}>
          <div ref={mapRef} style={{ width: '100%', height: '100%' }} />

          {(!isMapLoaded || mapError) && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              textAlign: 'center',
              padding: '20px'
            }}>
              <div>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>🗺️</div>
                <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
                  {mapError ? 'Map Unavailable' : 'Loading Live Map...'}
                </div>
                <div style={{ fontSize: '14px', opacity: 0.8 }}>
                  {mapError || 'Connecting to mapping service'}
                </div>
              </div>
            </div>
          )}

          {/* Live Stats Overlay */}
          <div style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(10px)',
            padding: '12px',
            borderRadius: '8px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
            fontSize: '12px'
          }}>
            <div style={{ fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>Live Stats</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <div>🚗 {mockData.drivers.filter(d => d.status === 'available').length} Available</div>
              <div>🟡 {mockData.drivers.filter(d => d.status === 'busy').length} Busy</div>
              <div>👤 {mockData.riders.filter(r => r.status === 'waiting').length} Waiting</div>
              <div>🚗 {mockData.riders.filter(r => r.status === 'riding').length} Active Rides</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '20px',
        marginBottom: '32px'
      }}>
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} style={{
              background: 'white',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
              border: '1px solid #e2e8f0'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '16px'
              }}>
                <span style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#64748b',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  {stat.title}
                </span>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '12px',
                  backgroundColor: `${stat.color}20`,
                  color: stat.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Icon size={24} />
                </div>
              </div>
              <div style={{
                fontSize: '28px',
                fontWeight: '700',
                color: '#1e293b',
                marginBottom: '8px'
              }}>
                {stat.value}
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '14px',
                color: stat.positive ? '#10b981' : '#ef4444'
              }}>
                <TrendingUp size={12} />
                {stat.change}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts and Activity Feed */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '2fr 1fr 1fr',
        gap: '24px',
        marginBottom: '32px'
      }}>
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          border: '1px solid #e2e8f0'
        }}>
          <h3 style={{
            fontSize: '20px',
            fontWeight: '700',
            color: '#1e293b',
            marginBottom: '24px'
          }}>
            Rides Today
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="rides"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '24px'
          }}>
            <h3 style={{
              fontSize: '20px',
              fontWeight: '700',
              color: '#1e293b',
              margin: 0
            }}>
              Recent Activity
            </h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {activities.map((activity) => (
              <div key={activity.id} style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px'
              }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: '#e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#64748b',
                  flexShrink: 0
                }}>
                  {activity.avatar}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontSize: '14px',
                    color: '#1e293b',
                    lineHeight: '1.4',
                    marginBottom: '4px'
                  }}>
                    <strong>{activity.user}</strong> {activity.action}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: '#64748b'
                  }}>
                    {activity.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* QR Codes for Mobile Apps */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          border: '1px solid #e2e8f0'
        }}>
          <h3 style={{
            fontSize: '20px',
            fontWeight: '700',
            color: '#1e293b',
            marginBottom: '24px'
          }}>
            Mobile App QR Codes
          </h3>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}>
            <div style={{ textAlign: 'center' }}>
              <h4 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#1e293b',
                marginBottom: '12px'
              }}>
                🚗 Driver App
              </h4>
              <QRCodeGenerator url={`${window.location.origin}/driver`} size={120} />
            </div>
            <div style={{ textAlign: 'center' }}>
              <h4 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#1e293b',
                marginBottom: '12px'
              }}>
                👤 Rider App
              </h4>
              <QRCodeGenerator url={`${window.location.origin}/rider`} size={120} />
            </div>
          </div>
          <div style={{
            marginTop: '16px',
            padding: '12px',
            backgroundColor: '#f0f9ff',
            borderRadius: '8px',
            border: '1px solid #0ea5e9',
            textAlign: 'center'
          }}>
            <p style={{
              fontSize: '12px',
              color: '#0369a1',
              margin: 0,
              fontWeight: '500'
            }}>
              📱 Scan these codes with mobile devices to access the apps directly
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;