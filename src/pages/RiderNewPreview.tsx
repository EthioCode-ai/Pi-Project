import React, { useState } from 'react';
import { MapPin, Navigation, Search, Mic } from 'lucide-react';

export default function RiderNewPreview() {
  const [pickupAddress, setPickupAddress] = useState('');
  const [destination, setDestination] = useState('');

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#e5e7eb',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start',
      padding: '20px'
    }}>
      {/* MOBILE APP CONTAINER */}
      <div style={{
        width: '375px',  // iPhone standard width
        maxHeight: '812px',  // iPhone standard height
        backgroundColor: '#f3f4f6',
        borderRadius: '20px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
        overflow: 'hidden',
        border: '8px solid #1f2937'  // Phone bezel
      }}>
        {/* Header */}
        <div style={{ 
          backgroundColor: '#1f2937', 
          color: 'white', 
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <h1 style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>
            π NEW DESIGN PREVIEW
          </h1>
        </div>

        {/* Mobile Content - Scrollable */}
        <div style={{ 
          padding: '16px', 
          height: 'calc(812px - 60px)',  // Account for header height
          overflowY: 'auto'
        }}>
          {/* NEW COMPACT "WHERE TO?" SECTION */}
          <div style={{ 
            backgroundColor: 'white', 
            padding: '16px',  // Reduced from 20px for compactness
            borderRadius: '16px', 
            marginBottom: '16px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{ 
              fontSize: '16px',  // Reduced from 18px for compactness
              fontWeight: '600', 
              marginBottom: '12px',  // Reduced from 16px
              color: '#1f2937'
            }}>
              Where to?
            </h2>
            
            {/* NEW: PICKUP ADDRESS INPUT */}
            <div style={{ position: 'relative', marginBottom: '12px' }}>
              <MapPin size={18} style={{ 
                position: 'absolute', 
                left: '12px', 
                top: '50%', 
                transform: 'translateY(-50%)', 
                color: '#ef4444'  // Red color for pickup pin
              }} />
              <input
                type="text"
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                placeholder=""
                style={{
                  width: '100%',
                  padding: '10px 44px 10px 40px',  // Slightly smaller padding
                  border: '2px solid #e5e7eb',
                  borderRadius: '10px',  // Slightly smaller radius
                  fontSize: '14px',  // Smaller font size
                  outline: 'none',
                  backgroundColor: '#f9fafb'
                }}
              />
              {/* Helper text inside input area */}
              {!pickupAddress && (
                <div style={{
                  position: 'absolute',
                  left: '40px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#9ca3af',
                  fontSize: '12px',  // Small helper text
                  pointerEvents: 'none'
                }}>
                  Drag the Red Pin or enter pickup address...
                </div>
              )}
              {/* Mic button for pickup */}
              <Mic 
                size={16} 
                style={{ 
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#3b82f6',
                  cursor: 'pointer'
                }} 
              />
            </div>

            {/* UPDATED: DESTINATION INPUT - More compact */}
            <div style={{ position: 'relative' }}>
              <Search size={18} style={{ 
                position: 'absolute', 
                left: '12px', 
                top: '50%', 
                transform: 'translateY(-50%)', 
                color: '#9ca3af' 
              }} />
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Tell me where you'd like to go..."
                style={{
                  width: '100%',
                  padding: '10px 120px 10px 40px',  // Adjusted for better icon alignment
                  border: '2px solid #e5e7eb',
                  borderRadius: '10px',  // Slightly smaller radius
                  fontSize: '14px',  // Smaller font size for consistency
                  outline: 'none'
                }}
              />
              {/* UPDATED: Better aligned controls */}
              <div style={{ 
                position: 'absolute', 
                right: '12px', 
                top: '50%', 
                transform: 'translateY(-50%)', 
                display: 'flex',
                alignItems: 'center',
                gap: '10px'  // Increased gap for better spacing
              }}>
                <div 
                  style={{ 
                    color: '#ef4444',
                    cursor: 'pointer',
                    fontSize: '16px',  // Consistent size
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '20px',
                    height: '20px'
                  }} 
                >
                  🔄
                </div>
                <Navigation 
                  size={16}  // Consistent smaller size
                  style={{ 
                    color: '#10b981',
                    cursor: 'pointer'
                  }} 
                />
                <Mic 
                  size={16}  // Consistent smaller size
                  style={{ 
                    color: '#3b82f6',
                    cursor: 'pointer'
                  }} 
                />
              </div>
            </div>
          </div>

          {/* MOBILE MAP AREA */}
          <div style={{ 
            backgroundColor: '#e5e7eb', 
            height: '250px',
            borderRadius: '16px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#6b7280',
            fontSize: '14px',
            fontWeight: '500',
            marginBottom: '16px'
          }}>
            <div style={{ textAlign: 'center' }}>
              🗺️ Map Area
              <br />
              <span style={{ fontSize: '11px', marginTop: '4px', display: 'block' }}>
                Red pin drag message removed
              </span>
            </div>
          </div>

          {/* MOBILE SUMMARY */}
          <div style={{ 
            backgroundColor: 'white', 
            padding: '12px',
            borderRadius: '12px', 
            marginBottom: '16px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ 
              fontSize: '14px', 
              fontWeight: '600', 
              marginBottom: '8px',
              color: '#1f2937'
            }}>
              📋 Changes Made:
            </h3>
            <div style={{ fontSize: '12px', lineHeight: '1.5', color: '#374151' }}>
              <div style={{ marginBottom: '4px' }}>
                ✅ More compact layout
              </div>
              <div style={{ marginBottom: '4px' }}>
                ✅ New pickup address input with red pin
              </div>
              <div style={{ marginBottom: '4px' }}>
                ✅ Helper text: "Drag the Red Pin or enter..."
              </div>
              <div style={{ marginBottom: '4px' }}>
                ✅ Better aligned destination controls
              </div>
              <div style={{ marginBottom: '4px' }}>
                ✅ Removed "Drag red pin" map message
              </div>
            </div>
          </div>

          {/* APPROVAL SECTION */}
          <div style={{ 
            backgroundColor: '#fef3c7', 
            border: '2px solid #f59e0b',
            padding: '12px',
            borderRadius: '12px', 
            textAlign: 'center'
          }}>
            <h3 style={{ 
              fontSize: '14px', 
              fontWeight: '600', 
              marginBottom: '6px',
              color: '#92400e'
            }}>
              ⏳ Ready for Implementation
            </h3>
            <p style={{ 
              fontSize: '12px', 
              color: '#92400e',
              margin: 0,
              lineHeight: '1.4'
            }}>
              Mobile-optimized design ready!<br />
              Approve to implement in Rider App.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}