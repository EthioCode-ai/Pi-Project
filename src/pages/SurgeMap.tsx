
import React, { useState, useEffect } from 'react';
import { TrendingUp, MapPin, DollarSign, Users, Clock, Plane } from 'lucide-react';

interface SurgeZone {
  id: string;
  name: string;
  coordinates: { lat: number; lng: number };
  surgeMultiplier: number;
  demandLevel: 'low' | 'medium' | 'high' | 'extreme';
  estimatedRides: number;
  avgFare: number;
  radius?: number;
  isAirport?: boolean;
  airportCode?: string;
}

interface AirportGeofence {
  id: string;
  name: string;
  code: string;
  coordinates: { lat: number; lng: number };
  radius: number; // in kilometers
  surgeMultiplier: number;
  queueLength: number;
  avgWaitTime: string;
  demandLevel: 'low' | 'medium' | 'high' | 'extreme';
}

const SurgeMap: React.FC = () => {
  const [selectedZone, setSelectedZone] = useState<string>('lax');
  const [refreshInterval, setRefreshInterval] = useState<number>(30);
  const [showAirportMode, setShowAirportMode] = useState<boolean>(true);

  // Major US Airport Locations with Geofencing
  const airportGeofences: AirportGeofence[] = [
    {
      id: 'lax',
      name: 'Los Angeles International Airport',
      code: 'LAX',
      coordinates: { lat: 33.9425, lng: -118.4081 },
      radius: 3.5,
      surgeMultiplier: 1.8,
      queueLength: 47,
      avgWaitTime: '23 min',
      demandLevel: 'extreme'
    },
    {
      id: 'jfk',
      name: 'John F. Kennedy International Airport',
      code: 'JFK',
      coordinates: { lat: 40.6413, lng: -73.7781 },
      radius: 3.2,
      surgeMultiplier: 1.6,
      queueLength: 32,
      avgWaitTime: '18 min',
      demandLevel: 'high'
    },
    {
      id: 'ord',
      name: "O'Hare International Airport",
      code: 'ORD',
      coordinates: { lat: 41.9742, lng: -87.9073 },
      radius: 4.0,
      surgeMultiplier: 1.5,
      queueLength: 28,
      avgWaitTime: '15 min',
      demandLevel: 'high'
    },
    {
      id: 'atl',
      name: 'Hartsfield-Jackson Atlanta International',
      code: 'ATL',
      coordinates: { lat: 33.6407, lng: -84.4277 },
      radius: 3.8,
      surgeMultiplier: 1.4,
      queueLength: 41,
      avgWaitTime: '20 min',
      demandLevel: 'high'
    },
    {
      id: 'dfw',
      name: 'Dallas/Fort Worth International',
      code: 'DFW',
      coordinates: { lat: 32.8998, lng: -97.0403 },
      radius: 4.5,
      surgeMultiplier: 1.3,
      queueLength: 35,
      avgWaitTime: '16 min',
      demandLevel: 'medium'
    },
    {
      id: 'den',
      name: 'Denver International Airport',
      code: 'DEN',
      coordinates: { lat: 39.8561, lng: -104.6737 },
      radius: 3.0,
      surgeMultiplier: 1.2,
      queueLength: 24,
      avgWaitTime: '12 min',
      demandLevel: 'medium'
    },
    {
      id: 'sfo',
      name: 'San Francisco International',
      code: 'SFO',
      coordinates: { lat: 37.6213, lng: -122.3790 },
      radius: 2.8,
      surgeMultiplier: 1.7,
      queueLength: 39,
      avgWaitTime: '21 min',
      demandLevel: 'extreme'
    },
    {
      id: 'sea',
      name: 'Seattle-Tacoma International',
      code: 'SEA',
      coordinates: { lat: 47.4502, lng: -122.3088 },
      radius: 3.1,
      surgeMultiplier: 1.4,
      queueLength: 26,
      avgWaitTime: '14 min',
      demandLevel: 'medium'
    },
    {
      id: 'mia',
      name: 'Miami International Airport',
      code: 'MIA',
      coordinates: { lat: 25.7959, lng: -80.2870 },
      radius: 2.5,
      surgeMultiplier: 1.5,
      queueLength: 19,
      avgWaitTime: '12 min',
      demandLevel: 'high'
    },
    {
      id: 'lga',
      name: 'LaGuardia Airport',
      code: 'LGA',
      coordinates: { lat: 40.7769, lng: -73.8740 },
      radius: 2.2,
      surgeMultiplier: 1.6,
      queueLength: 22,
      avgWaitTime: '15 min',
      demandLevel: 'high'
    },
    {
      id: 'bos',
      name: 'Boston Logan International',
      code: 'BOS',
      coordinates: { lat: 42.3656, lng: -71.0096 },
      radius: 2.7,
      surgeMultiplier: 1.3,
      queueLength: 18,
      avgWaitTime: '11 min',
      demandLevel: 'medium'
    },
    {
      id: 'xna',
      name: 'Northwest Arkansas Regional',
      code: 'XNA',
      coordinates: { lat: 36.2818, lng: -94.3068 },
      radius: 2.0,
      surgeMultiplier: 1.1,
      queueLength: 8,
      avgWaitTime: '8 min',
      demandLevel: 'low'
    }
  ];

  // Regular city surge zones
  const cityZones: SurgeZone[] = [
    {
      id: 'hollywood',
      name: 'Hollywood & Highland',
      coordinates: { lat: 34.1022, lng: -118.3390 },
      surgeMultiplier: 1.4,
      demandLevel: 'high',
      estimatedRides: 23,
      avgFare: 18.75
    },
    {
      id: 'downtown_la',
      name: 'Downtown LA',
      coordinates: { lat: 34.0522, lng: -118.2437 },
      surgeMultiplier: 1.2,
      demandLevel: 'medium',
      estimatedRides: 31,
      avgFare: 22.30
    },
    {
      id: 'times_square',
      name: 'Times Square NYC',
      coordinates: { lat: 40.7580, lng: -73.9855 },
      surgeMultiplier: 1.9,
      demandLevel: 'extreme',
      estimatedRides: 67,
      avgFare: 28.50
    },
    {
      id: 'south_beach',
      name: 'South Beach Miami',
      coordinates: { lat: 25.7907, lng: -80.1300 },
      surgeMultiplier: 1.6,
      demandLevel: 'high',
      estimatedRides: 42,
      avgFare: 24.80
    }
  ];

  const getDemandColor = (level: string) => {
    switch (level) {
      case 'extreme': return '#dc2626';
      case 'high': return '#ea580c';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  const getSurgeIcon = (multiplier: number) => {
    if (multiplier >= 1.5) return '🔥';
    if (multiplier >= 1.3) return '⚡';
    if (multiplier >= 1.1) return '📈';
    return '✅';
  };

  const getAirportPremium = (surgeMultiplier: number, baseFare: number = 25) => {
    return `+$${((surgeMultiplier - 1) * baseFare).toFixed(0)}`;
  };

  useEffect(() => {
    const timer = setInterval(() => {
      // Simulate real-time updates
      console.log('Updating surge data...');
    }, refreshInterval * 1000);

    return () => clearInterval(timer);
  }, [refreshInterval]);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
      padding: '20px'
    }}>
      {/* Header */}
      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '20px',
        marginBottom: '20px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <TrendingUp size={24} color="#dc2626" />
            <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1f2937', margin: 0 }}>
              Live Surge & Airport Heatmap
            </h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '8px',
              height: '8px',
              background: '#10b981',
              borderRadius: '50%',
              animation: 'pulse 2s infinite'
            }} />
            <span style={{ fontSize: '12px', color: '#6b7280' }}>
              Updates every {refreshInterval}s
            </span>
          </div>
        </div>

        {/* Mode Toggle */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <button
            onClick={() => setShowAirportMode(true)}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: showAirportMode ? '#3b82f6' : '#f3f4f6',
              color: showAirportMode ? 'white' : '#6b7280',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Plane size={16} />
            Airport Zones
          </button>
          <button
            onClick={() => setShowAirportMode(false)}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: !showAirportMode ? '#3b82f6' : '#f3f4f6',
              color: !showAirportMode ? 'white' : '#6b7280',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <MapPin size={16} />
            City Zones
          </button>
        </div>

        {/* Heatmap Legend */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: '#6b7280' }}>Surge Level:</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              {[
                { level: 'low', color: '#10b981', label: '1.0-1.2x' },
                { level: 'medium', color: '#f59e0b', label: '1.2-1.4x' },
                { level: 'high', color: '#ea580c', label: '1.4-1.7x' },
                { level: 'extreme', color: '#dc2626', label: '1.7x+' }
              ].map(item => (
                <div key={item.level} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <div style={{
                    width: '12px',
                    height: '12px',
                    background: item.color,
                    borderRadius: '2px'
                  }} />
                  <span style={{ fontSize: '10px', color: '#6b7280' }}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Airport Geofences Grid */}
      {showAirportMode && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '20px',
          marginBottom: '20px'
        }}>
          {airportGeofences.map(airport => (
            <div
              key={airport.id}
              onClick={() => setSelectedZone(airport.id)}
              style={{
                background: selectedZone === airport.id ? 'linear-gradient(135deg, #3b82f6, #1d4ed8)' : 'white',
                color: selectedZone === airport.id ? 'white' : '#1f2937',
                borderRadius: '16px',
                padding: '20px',
                cursor: 'pointer',
                transition: 'all 0.3s',
                boxShadow: selectedZone === airport.id ? '0 8px 30px rgba(59, 130, 246, 0.3)' : '0 4px 20px rgba(0,0,0,0.1)',
                transform: selectedZone === airport.id ? 'translateY(-4px)' : 'none'
              }}
            >
              {/* Airport Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Plane size={20} />
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '16px' }}>{airport.code}</div>
                    <div style={{ fontSize: '12px', opacity: 0.8 }}>{airport.name}</div>
                  </div>
                </div>
                <div style={{ fontSize: '20px' }}>{getSurgeIcon(airport.surgeMultiplier)}</div>
              </div>

              {/* Geofence Info */}
              <div style={{
                background: selectedZone === airport.id ? 'rgba(255,255,255,0.1)' : '#f8fafc',
                borderRadius: '8px',
                padding: '12px',
                marginBottom: '16px'
              }}>
                <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '4px' }}>
                  GEOFENCE RADIUS
                </div>
                <div style={{ fontSize: '16px', fontWeight: '700' }}>
                  {airport.radius} km
                </div>
              </div>

              {/* Surge Multiplier */}
              <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                <div style={{
                  fontSize: '32px',
                  fontWeight: '700',
                  marginBottom: '4px',
                  color: selectedZone === airport.id ? 'white' : getDemandColor(airport.demandLevel)
                }}>
                  {airport.surgeMultiplier}x
                </div>
                <div style={{ fontSize: '12px', opacity: 0.8 }}>
                  {getAirportPremium(airport.surgeMultiplier)} premium
                </div>
              </div>

              {/* Airport Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ textAlign: 'center', padding: '12px', background: selectedZone === airport.id ? 'rgba(255,255,255,0.1)' : '#f9fafb', borderRadius: '8px' }}>
                  <Users size={16} style={{ margin: '0 auto 4px', display: 'block' }} />
                  <div style={{ fontSize: '16px', fontWeight: '700' }}>{airport.queueLength}</div>
                  <div style={{ fontSize: '10px', opacity: 0.8 }}>Queue Length</div>
                </div>
                
                <div style={{ textAlign: 'center', padding: '12px', background: selectedZone === airport.id ? 'rgba(255,255,255,0.1)' : '#f9fafb', borderRadius: '8px' }}>
                  <Clock size={16} style={{ margin: '0 auto 4px', display: 'block' }} />
                  <div style={{ fontSize: '16px', fontWeight: '700' }}>{airport.avgWaitTime}</div>
                  <div style={{ fontSize: '10px', opacity: 0.8 }}>Avg Wait</div>
                </div>
              </div>

              {/* Demand Level Indicator */}
              <div style={{
                marginTop: '12px',
                padding: '8px 12px',
                background: selectedZone === airport.id ? 'rgba(255,255,255,0.1)' : getDemandColor(airport.demandLevel),
                color: selectedZone === airport.id ? 'white' : 'white',
                borderRadius: '8px',
                textAlign: 'center',
                fontSize: '12px',
                fontWeight: '600',
                textTransform: 'uppercase'
              }}>
                {airport.demandLevel} Demand Zone
              </div>
            </div>
          ))}
        </div>
      )}

      {/* City Zones Grid */}
      {!showAirportMode && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '20px',
          marginBottom: '20px'
        }}>
          {cityZones.map(zone => (
            <div
              key={zone.id}
              onClick={() => setSelectedZone(zone.id)}
              style={{
                background: selectedZone === zone.id ? 'linear-gradient(135deg, #3b82f6, #1d4ed8)' : 'white',
                color: selectedZone === zone.id ? 'white' : '#1f2937',
                borderRadius: '16px',
                padding: '20px',
                cursor: 'pointer',
                transition: 'all 0.3s',
                boxShadow: selectedZone === zone.id ? '0 8px 30px rgba(59, 130, 246, 0.3)' : '0 4px 20px rgba(0,0,0,0.1)',
                transform: selectedZone === zone.id ? 'translateY(-4px)' : 'none'
              }}
            >
              {/* Zone Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MapPin size={20} />
                  <span style={{ fontWeight: '600', fontSize: '14px' }}>{zone.name}</span>
                </div>
                <div style={{ fontSize: '20px' }}>{getSurgeIcon(zone.surgeMultiplier)}</div>
              </div>

              {/* Surge Multiplier */}
              <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                <div style={{
                  fontSize: '32px',
                  fontWeight: '700',
                  marginBottom: '4px',
                  color: selectedZone === zone.id ? 'white' : getDemandColor(zone.demandLevel)
                }}>
                  {zone.surgeMultiplier}x
                </div>
                <div style={{ fontSize: '12px', opacity: 0.8 }}>
                  Surge Multiplier
                </div>
              </div>

              {/* Zone Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ textAlign: 'center', padding: '12px', background: selectedZone === zone.id ? 'rgba(255,255,255,0.1)' : '#f9fafb', borderRadius: '8px' }}>
                  <Users size={16} style={{ margin: '0 auto 4px', display: 'block' }} />
                  <div style={{ fontSize: '16px', fontWeight: '700' }}>{zone.estimatedRides}</div>
                  <div style={{ fontSize: '10px', opacity: 0.8 }}>Est. Rides</div>
                </div>
                
                <div style={{ textAlign: 'center', padding: '12px', background: selectedZone === zone.id ? 'rgba(255,255,255,0.1)' : '#f9fafb', borderRadius: '8px' }}>
                  <DollarSign size={16} style={{ margin: '0 auto 4px', display: 'block' }} />
                  <div style={{ fontSize: '16px', fontWeight: '700' }}>${zone.avgFare.toFixed(2)}</div>
                  <div style={{ fontSize: '10px', opacity: 0.8 }}>Avg Fare</div>
                </div>
              </div>

              {/* Demand Level Indicator */}
              <div style={{
                marginTop: '12px',
                padding: '8px 12px',
                background: selectedZone === zone.id ? 'rgba(255,255,255,0.1)' : getDemandColor(zone.demandLevel),
                color: selectedZone === zone.id ? 'white' : 'white',
                borderRadius: '8px',
                textAlign: 'center',
                fontSize: '12px',
                fontWeight: '600',
                textTransform: 'uppercase'
              }}>
                {zone.demandLevel} Demand
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Live Activity Feed */}
      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '20px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1f2937', marginBottom: '16px' }}>
          Live Activity Feed
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[
            { time: '1 min ago', message: 'LAX surge increased to 1.8x (+$13 premium)', type: 'surge', airport: true },
            { time: '3 min ago', message: 'JFK airport queue: 32 drivers waiting', type: 'queue', airport: true },
            { time: '5 min ago', message: 'SFO geofence activated - high demand detected', type: 'geofence', airport: true },
            { time: '8 min ago', message: 'ORD surge decreased to 1.5x', type: 'surge', airport: true },
            { time: '12 min ago', message: 'Times Square demand spike - 1.9x surge', type: 'demand', airport: false },
            { time: '15 min ago', message: 'DEN airport: 24 drivers in queue', type: 'queue', airport: true },
            { time: '18 min ago', message: 'ATL geofence breach - driver entering zone', type: 'geofence', airport: true }
          ].map((activity, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '12px 16px',
                background: '#f9fafb',
                borderRadius: '8px',
                borderLeft: `4px solid ${
                  activity.type === 'surge' ? '#dc2626' :
                  activity.type === 'queue' ? '#3b82f6' :
                  activity.type === 'geofence' ? '#8b5cf6' :
                  activity.type === 'demand' ? '#f59e0b' : '#10b981'
                }`
              }}
            >
              <div style={{ marginRight: '12px' }}>
                {activity.airport ? <Plane size={16} color="#6b7280" /> : <MapPin size={16} color="#6b7280" />}
              </div>
              <Clock size={14} color="#6b7280" style={{ marginRight: '8px' }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', color: '#1f2937' }}>{activity.message}</div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>{activity.time}</div>
              </div>
              {activity.type === 'geofence' && (
                <div style={{
                  background: '#8b5cf6',
                  color: 'white',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontSize: '10px',
                  fontWeight: '600'
                }}>
                  GEOFENCE
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SurgeMap;
