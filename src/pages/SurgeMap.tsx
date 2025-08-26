
import React, { useState, useEffect } from 'react';
import { TrendingUp, MapPin, DollarSign, Users, Clock } from 'lucide-react';

interface SurgeZone {
  id: string;
  name: string;
  coordinates: { lat: number; lng: number };
  surgeMultiplier: number;
  demandLevel: 'low' | 'medium' | 'high' | 'extreme';
  estimatedRides: number;
  avgFare: number;
}

const SurgeMap: React.FC = () => {
  const [selectedZone, setSelectedZone] = useState<string>('lax');
  const [refreshInterval, setRefreshInterval] = useState<number>(30);

  const surgeZones: SurgeZone[] = [
    {
      id: 'lax',
      name: 'Los Angeles International Airport (LAX)',
      coordinates: { lat: 33.9425, lng: -118.4081 },
      surgeMultiplier: 1.8,
      demandLevel: 'extreme',
      estimatedRides: 47,
      avgFare: 35.50
    },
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
      id: 'downtown',
      name: 'Downtown LA',
      coordinates: { lat: 34.0522, lng: -118.2437 },
      surgeMultiplier: 1.2,
      demandLevel: 'medium',
      estimatedRides: 31,
      avgFare: 22.30
    },
    {
      id: 'beverly',
      name: 'Beverly Hills',
      coordinates: { lat: 34.0736, lng: -118.4004 },
      surgeMultiplier: 1.6,
      demandLevel: 'high',
      estimatedRides: 18,
      avgFare: 28.90
    },
    {
      id: 'santa_monica',
      name: 'Santa Monica Beach',
      coordinates: { lat: 34.0195, lng: -118.4912 },
      surgeMultiplier: 1.3,
      demandLevel: 'medium',
      estimatedRides: 29,
      avgFare: 24.60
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
              Live Surge Pricing
            </h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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

        {/* Heatmap Legend */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: '#6b7280' }}>Demand Level:</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              {[
                { level: 'low', color: '#10b981', label: 'Low' },
                { level: 'medium', color: '#f59e0b', label: 'Medium' },
                { level: 'high', color: '#ea580c', label: 'High' },
                { level: 'extreme', color: '#dc2626', label: 'Extreme' }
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

      {/* Surge Zones Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '20px',
        marginBottom: '20px'
      }}>
        {surgeZones.map(zone => (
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
            { time: '2 min ago', message: 'LAX surge increased to 1.8x (+$13 premium)', type: 'surge' },
            { time: '5 min ago', message: '47 drivers joined LAX airport queue', type: 'queue' },
            { time: '8 min ago', message: 'Beverly Hills demand spike detected', type: 'demand' },
            { time: '12 min ago', message: 'Downtown LA surge decreased to 1.2x', type: 'surge' },
            { time: '15 min ago', message: 'Santa Monica Beach events starting', type: 'event' }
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
                  activity.type === 'demand' ? '#f59e0b' : '#10b981'
                }`
              }}
            >
              <Clock size={14} color="#6b7280" style={{ marginRight: '8px' }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', color: '#1f2937' }}>{activity.message}</div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>{activity.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SurgeMap;
