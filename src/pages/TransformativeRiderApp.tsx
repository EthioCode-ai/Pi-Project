import React from 'react';

// 🚀 TRANSFORMATIVE RIDESHARE APP - GUARANTEED TO WORK
export default function TransformativeRiderApp() {
  return (
    <div style={{ 
      padding: '20px', 
      backgroundColor: '#f8fafc',
      minHeight: '100vh',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        textAlign: 'center',
        marginBottom: '20px',
        padding: '20px',
        backgroundColor: '#4f46e5',
        color: 'white',
        borderRadius: '16px'
      }}>
        <h1 style={{ margin: 0, fontSize: '24px' }}>π Pi VIP - Top-Tier Rideshare Platform</h1>
        <p style={{ margin: '8px 0 0', opacity: 0.9 }}>Premium rides with advanced features</p>
      </div>

      {/* Location Input */}
      <div style={{
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '16px',
        marginBottom: '20px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ marginBottom: '16px', fontSize: '18px' }}>Where to?</h2>
        <input
          type="text"
          placeholder="Enter your destination..."
          style={{
            width: '100%',
            padding: '16px',
            border: '2px solid #e5e7eb',
            borderRadius: '12px',
            fontSize: '16px',
            boxSizing: 'border-box'
          }}
        />
      </div>

      {/* 🚀 TRANSFORMATIVE PREMIUM RIDES */}
      <div style={{
        backgroundColor: '#4f46e5',
        padding: '20px',
        borderRadius: '16px',
        marginBottom: '20px',
        color: 'white',
        border: '3px solid #10b981'
      }}>
        <div style={{
          backgroundColor: '#fbbf24',
          color: '#000',
          padding: '8px 16px',
          borderRadius: '20px',
          fontSize: '14px',
          fontWeight: '900',
          textAlign: 'center',
          marginBottom: '16px'
        }}>
          🚀 TRANSFORMATIVE PREMIUM FEATURES 🚀
        </div>
        
        <h2 style={{ marginBottom: '20px', fontSize: '20px', fontWeight: 'bold' }}>
          Choose Your Premium Pi VIP Ride
        </h2>

        {/* Premium Ride Options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Pi Pool - Ride Sharing */}
          <div style={{
            background: 'rgba(255,255,255,0.15)',
            padding: '20px',
            borderRadius: '12px',
            cursor: 'pointer',
            border: '2px solid rgba(255,255,255,0.2)',
            transition: 'all 0.3s ease'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '28px' }}>👥</span>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <strong style={{ fontSize: '18px' }}>Pi Pool</strong>
                      <span style={{
                        background: '#10b981',
                        padding: '4px 10px',
                        borderRadius: '16px',
                        fontSize: '11px',
                        fontWeight: '700'
                      }}>
                        🌱 ECO RIDE
                      </span>
                    </div>
                    <div style={{ fontSize: '14px', opacity: 0.95, marginTop: '4px' }}>
                      Share with others • Save 40% • Eco-friendly
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: '12px', color: '#10b981', fontWeight: '600' }}>
                  🌍 Saves 2.4kg CO₂ • Up to 3 passengers
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 'bold', fontSize: '20px' }}>$8.50</div>
                <div style={{ fontSize: '14px', opacity: 0.8 }}>12 min away</div>
              </div>
            </div>
          </div>

          {/* Green - Electric Rides */}
          <div style={{
            background: 'rgba(255,255,255,0.15)',
            padding: '20px',
            borderRadius: '12px',
            cursor: 'pointer',
            border: '2px solid rgba(255,255,255,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '28px' }}>🔋</span>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <strong style={{ fontSize: '18px' }}>Green</strong>
                      <span style={{
                        background: '#10b981',
                        padding: '4px 10px',
                        borderRadius: '16px',
                        fontSize: '11px',
                        fontWeight: '700'
                      }}>
                        🌱 ZERO EMISSIONS
                      </span>
                    </div>
                    <div style={{ fontSize: '14px', opacity: 0.95, marginTop: '4px' }}>
                      Electric & hybrid vehicles only
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: '12px', color: '#10b981', fontWeight: '600' }}>
                  🌍 Zero CO₂ emissions • Clean energy
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 'bold', fontSize: '20px' }}>$15.90</div>
                <div style={{ fontSize: '14px', opacity: 0.8 }}>7 min away</div>
              </div>
            </div>
          </div>

          {/* Premium - Luxury */}
          <div style={{
            background: 'rgba(255,255,255,0.15)',
            padding: '20px',
            borderRadius: '12px',
            cursor: 'pointer',
            border: '2px solid rgba(255,255,255,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '28px' }}>🏎️</span>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <strong style={{ fontSize: '18px' }}>Premium</strong>
                      <span style={{
                        background: '#f59e0b',
                        padding: '4px 10px',
                        borderRadius: '16px',
                        fontSize: '11px',
                        fontWeight: '700'
                      }}>
                        ✨ LUXURY
                      </span>
                    </div>
                    <div style={{ fontSize: '14px', opacity: 0.95, marginTop: '4px' }}>
                      Luxury sedans • Premium amenities
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: '12px', color: '#fbbf24', fontWeight: '600' }}>
                  🥂 Complimentary water • Phone chargers
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 'bold', fontSize: '20px' }}>$22.90</div>
                <div style={{ fontSize: '14px', opacity: 0.8 }}>7 min away</div>
              </div>
            </div>
          </div>

          {/* Accessible */}
          <div style={{
            background: 'rgba(255,255,255,0.15)',
            padding: '20px',
            borderRadius: '12px',
            cursor: 'pointer',
            border: '2px solid rgba(255,255,255,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '28px' }}>♿</span>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <strong style={{ fontSize: '18px' }}>Accessible</strong>
                      <span style={{
                        background: '#3b82f6',
                        padding: '4px 10px',
                        borderRadius: '16px',
                        fontSize: '11px',
                        fontWeight: '700'
                      }}>
                        ♿ ACCESSIBLE
                      </span>
                    </div>
                    <div style={{ fontSize: '14px', opacity: 0.95, marginTop: '4px' }}>
                      Wheelchair accessible • Trained drivers
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: '12px', color: '#60a5fa', fontWeight: '600' }}>
                  🚐 Extra space • Mobility assistance
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 'bold', fontSize: '20px' }}>$16.90</div>
                <div style={{ fontSize: '14px', opacity: 0.8 }}>8 min away</div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 🚀 ADVANCED FEATURES */}
      <div style={{
        backgroundColor: '#0ea5e9',
        padding: '20px',
        borderRadius: '16px',
        marginBottom: '20px',
        color: 'white'
      }}>
        <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: 'bold' }}>
          ⚡ Advanced Booking Options
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Schedule for Later */}
          <div style={{
            background: 'rgba(255,255,255,0.15)',
            padding: '16px',
            borderRadius: '12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '24px' }}>📅</span>
              <div>
                <div style={{ fontWeight: '700', fontSize: '16px' }}>Schedule for Later</div>
                <div style={{ fontSize: '12px', opacity: 0.9 }}>Book rides up to 30 days in advance</div>
              </div>
            </div>
            <div style={{
              background: '#10b981',
              padding: '6px 16px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '700'
            }}>
              Available
            </div>
          </div>
          
          {/* Multiple Stops */}
          <div style={{
            background: 'rgba(255,255,255,0.15)',
            padding: '16px',
            borderRadius: '12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '24px' }}>🛣️</span>
              <div>
                <div style={{ fontWeight: '700', fontSize: '16px' }}>Multiple Stops</div>
                <div style={{ fontSize: '12px', opacity: 0.9 }}>Add up to 3 stops to your journey</div>
              </div>
            </div>
            <div style={{
              background: '#10b981',
              padding: '6px 16px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '700'
            }}>
              Add Stops
            </div>
          </div>
          
          {/* Safety Features */}
          <div style={{
            background: 'rgba(255,255,255,0.15)',
            padding: '16px',
            borderRadius: '12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '24px' }}>🛡️</span>
              <div>
                <div style={{ fontWeight: '700', fontSize: '16px' }}>Share Trip (Safety)</div>
                <div style={{ fontSize: '12px', opacity: 0.9 }}>Live tracking with emergency contacts</div>
              </div>
            </div>
            <div style={{
              background: '#ef4444',
              padding: '6px 16px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '700'
            }}>
              Live Track
            </div>
          </div>
          
        </div>
      </div>

      {/* Book Button */}
      <button style={{
        width: '100%',
        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        color: 'white',
        border: 'none',
        borderRadius: '16px',
        padding: '20px',
        fontSize: '18px',
        fontWeight: '700',
        cursor: 'pointer',
        boxShadow: '0 4px 20px rgba(16, 185, 129, 0.3)'
      }}>
        🚀 Book Premium Pi VIP Ride
      </button>

      {/* Footer */}
      <div style={{
        textAlign: 'center',
        marginTop: '30px',
        padding: '20px',
        backgroundColor: 'white',
        borderRadius: '16px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ margin: '0 0 10px', color: '#1f2937' }}>✨ Pi VIP Premium Features</h3>
        <p style={{ margin: 0, color: '#6b7280' }}>
          Ride sharing • Electric vehicles • Luxury options • Advanced scheduling
          <br />
          Safety tracking • Multi-stop trips • Carbon offset • Accessibility support
        </p>
      </div>
    </div>
  );
}