import React from 'react';

export default function SimpleRider() {
  return (
    <div style={{ 
      padding: '20px',
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#f0f9ff',
      minHeight: '100vh'
    }}>
      {/* Header */}
      <div style={{
        backgroundColor: '#1e40af',
        color: 'white',
        padding: '30px',
        borderRadius: '16px',
        textAlign: 'center',
        marginBottom: '20px'
      }}>
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold' }}>
          🚀 Pi VIP - Premium Rideshare Platform
        </h1>
        <p style={{ margin: '10px 0 0', fontSize: '16px', opacity: 0.9 }}>
          Top-tier rideshare with transformative features
        </p>
      </div>

      {/* Destination Input */}
      <div style={{
        backgroundColor: 'white',
        padding: '25px',
        borderRadius: '16px',
        marginBottom: '20px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ margin: '0 0 15px', fontSize: '20px', color: '#1f2937' }}>Where to?</h2>
        <input
          type="text"
          placeholder="Enter your destination..."
          style={{
            width: '100%',
            padding: '18px',
            border: '2px solid #e5e7eb',
            borderRadius: '12px',
            fontSize: '16px',
            boxSizing: 'border-box'
          }}
        />
      </div>

      {/* TRANSFORMATIVE PREMIUM RIDES */}
      <div style={{
        backgroundColor: '#7c3aed',
        padding: '25px',
        borderRadius: '16px',
        marginBottom: '20px',
        color: 'white',
        boxShadow: '0 8px 25px rgba(124, 58, 237, 0.3)'
      }}>
        <div style={{
          backgroundColor: '#fbbf24',
          color: '#000',
          padding: '10px 20px',
          borderRadius: '25px',
          fontSize: '16px',
          fontWeight: '900',
          textAlign: 'center',
          marginBottom: '20px',
          textTransform: 'uppercase',
          letterSpacing: '1px'
        }}>
          🚀 TRANSFORMATIVE PREMIUM FEATURES 🚀
        </div>
        
        <h2 style={{ margin: '0 0 25px', fontSize: '22px', fontWeight: 'bold', textAlign: 'center' }}>
          Premium Pi VIP Ride Options
        </h2>

        {/* Premium Ride Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Pi Pool */}
          <div style={{
            background: 'rgba(255,255,255,0.2)',
            padding: '25px',
            borderRadius: '15px',
            border: '2px solid rgba(255,255,255,0.3)',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '32px' }}>👥</span>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '20px' }}>Pi Pool</strong>
                      <span style={{
                        background: '#10b981',
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '700'
                      }}>
                        🌱 ECO SHARE
                      </span>
                    </div>
                    <div style={{ fontSize: '15px', opacity: 0.95, marginTop: '6px' }}>
                      Share with others • Save 40% • Eco-friendly
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: '13px', color: '#a7f3d0', fontWeight: '600' }}>
                  🌍 Saves 2.4kg CO₂ • Up to 3 passengers • Shared ride
                </div>
              </div>
              <div style={{ textAlign: 'right', paddingLeft: '20px' }}>
                <div style={{ fontWeight: 'bold', fontSize: '24px' }}>$8.50</div>
                <div style={{ fontSize: '14px', opacity: 0.8 }}>12 min</div>
              </div>
            </div>
          </div>

          {/* Green Electric */}
          <div style={{
            background: 'rgba(255,255,255,0.2)',
            padding: '25px',
            borderRadius: '15px',
            border: '2px solid rgba(255,255,255,0.3)',
            cursor: 'pointer'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '32px' }}>🔋</span>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '20px' }}>Green</strong>
                      <span style={{
                        background: '#10b981',
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '700'
                      }}>
                        🌱 ZERO EMISSIONS
                      </span>
                    </div>
                    <div style={{ fontSize: '15px', opacity: 0.95, marginTop: '6px' }}>
                      Electric & hybrid vehicles only
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: '13px', color: '#a7f3d0', fontWeight: '600' }}>
                  🌍 Zero CO₂ emissions • Clean energy • Sustainable
                </div>
              </div>
              <div style={{ textAlign: 'right', paddingLeft: '20px' }}>
                <div style={{ fontWeight: 'bold', fontSize: '24px' }}>$15.90</div>
                <div style={{ fontSize: '14px', opacity: 0.8 }}>7 min</div>
              </div>
            </div>
          </div>

          {/* Premium Luxury */}
          <div style={{
            background: 'rgba(255,255,255,0.2)',
            padding: '25px',
            borderRadius: '15px',
            border: '2px solid rgba(255,255,255,0.3)',
            cursor: 'pointer'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '32px' }}>🏎️</span>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '20px' }}>Premium</strong>
                      <span style={{
                        background: '#f59e0b',
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '700'
                      }}>
                        ✨ LUXURY
                      </span>
                    </div>
                    <div style={{ fontSize: '15px', opacity: 0.95, marginTop: '6px' }}>
                      Luxury sedans • Premium amenities
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: '13px', color: '#fed7aa', fontWeight: '600' }}>
                  🥂 Complimentary water • Phone chargers • Wi-Fi
                </div>
              </div>
              <div style={{ textAlign: 'right', paddingLeft: '20px' }}>
                <div style={{ fontWeight: 'bold', fontSize: '24px' }}>$22.90</div>
                <div style={{ fontSize: '14px', opacity: 0.8 }}>7 min</div>
              </div>
            </div>
          </div>

          {/* Accessible */}
          <div style={{
            background: 'rgba(255,255,255,0.2)',
            padding: '25px',
            borderRadius: '15px',
            border: '2px solid rgba(255,255,255,0.3)',
            cursor: 'pointer'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '32px' }}>♿</span>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '20px' }}>Accessible</strong>
                      <span style={{
                        background: '#3b82f6',
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '700'
                      }}>
                        ♿ ACCESSIBLE
                      </span>
                    </div>
                    <div style={{ fontSize: '15px', opacity: 0.95, marginTop: '6px' }}>
                      Wheelchair accessible • Trained drivers
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: '13px', color: '#bfdbfe', fontWeight: '600' }}>
                  🚐 Extra space • Mobility assistance • Certified
                </div>
              </div>
              <div style={{ textAlign: 'right', paddingLeft: '20px' }}>
                <div style={{ fontWeight: 'bold', fontSize: '24px' }}>$16.90</div>
                <div style={{ fontSize: '14px', opacity: 0.8 }}>8 min</div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ADVANCED FEATURES */}
      <div style={{
        backgroundColor: '#0f766e',
        padding: '25px',
        borderRadius: '16px',
        marginBottom: '20px',
        color: 'white',
        boxShadow: '0 8px 25px rgba(15, 118, 110, 0.3)'
      }}>
        <h3 style={{ margin: '0 0 20px', fontSize: '20px', fontWeight: 'bold', textAlign: 'center' }}>
          ⚡ Advanced Booking Options
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          
          {/* Schedule */}
          <div style={{
            background: 'rgba(255,255,255,0.15)',
            padding: '20px',
            borderRadius: '12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <span style={{ fontSize: '28px' }}>📅</span>
              <div>
                <div style={{ fontWeight: '700', fontSize: '18px' }}>Schedule for Later</div>
                <div style={{ fontSize: '14px', opacity: 0.9 }}>Book rides up to 30 days in advance</div>
              </div>
            </div>
            <div style={{
              background: '#059669',
              padding: '8px 18px',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: '700'
            }}>
              Available
            </div>
          </div>
          
          {/* Multi-stop */}
          <div style={{
            background: 'rgba(255,255,255,0.15)',
            padding: '20px',
            borderRadius: '12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <span style={{ fontSize: '28px' }}>🛣️</span>
              <div>
                <div style={{ fontWeight: '700', fontSize: '18px' }}>Multiple Stops</div>
                <div style={{ fontSize: '14px', opacity: 0.9 }}>Add up to 3 stops to your journey</div>
              </div>
            </div>
            <div style={{
              background: '#059669',
              padding: '8px 18px',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: '700'
            }}>
              Add Stops
            </div>
          </div>
          
          {/* Safety */}
          <div style={{
            background: 'rgba(255,255,255,0.15)',
            padding: '20px',
            borderRadius: '12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <span style={{ fontSize: '28px' }}>🛡️</span>
              <div>
                <div style={{ fontWeight: '700', fontSize: '18px' }}>Share Trip (Safety)</div>
                <div style={{ fontSize: '14px', opacity: 0.9 }}>Live tracking with emergency contacts</div>
              </div>
            </div>
            <div style={{
              background: '#dc2626',
              padding: '8px 18px',
              borderRadius: '25px',
              fontSize: '14px',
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
        background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
        color: 'white',
        border: 'none',
        borderRadius: '16px',
        padding: '25px',
        fontSize: '20px',
        fontWeight: '700',
        cursor: 'pointer',
        boxShadow: '0 8px 25px rgba(5, 150, 105, 0.4)',
        textTransform: 'uppercase',
        letterSpacing: '1px'
      }}>
        🚀 Book Premium Pi VIP Ride
      </button>

      {/* Features Summary */}
      <div style={{
        textAlign: 'center',
        marginTop: '30px',
        padding: '25px',
        backgroundColor: 'white',
        borderRadius: '16px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ margin: '0 0 15px', color: '#1f2937', fontSize: '20px' }}>✨ Pi VIP Transformative Features</h3>
        <p style={{ margin: 0, color: '#6b7280', lineHeight: '1.6', fontSize: '15px' }}>
          <strong>Ride Sharing</strong> • <strong>Electric Vehicles</strong> • <strong>Luxury Options</strong> • <strong>Advanced Scheduling</strong>
          <br />
          <strong>Safety Tracking</strong> • <strong>Multi-Stop Trips</strong> • <strong>Carbon Offset</strong> • <strong>Accessibility Support</strong>
        </p>
      </div>
    </div>
  );
}