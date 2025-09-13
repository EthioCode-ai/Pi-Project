import React, { useState } from 'react';
import { MapPin, Navigation, Search, Mic } from 'lucide-react';

export default function RiderNewPreview() {
  const [pickupAddress, setPickupAddress] = useState('');
  const [destination, setDestination] = useState('');

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f3f4f6',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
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
        <h1 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>
          π Your VIP Ride - NEW DESIGN PREVIEW
        </h1>
      </div>

      {/* Content */}
      <div style={{ padding: '16px' }}>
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

        {/* COMPARISON SECTION */}
        <div style={{ 
          backgroundColor: 'white', 
          padding: '16px',
          borderRadius: '16px', 
          marginBottom: '16px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ 
            fontSize: '16px', 
            fontWeight: '600', 
            marginBottom: '12px',
            color: '#1f2937'
          }}>
            📋 Changes Made:
          </h3>
          <div style={{ fontSize: '14px', lineHeight: '1.6', color: '#374151' }}>
            <div style={{ marginBottom: '8px' }}>
              ✅ <strong>More compact layout:</strong> Reduced padding and font sizes
            </div>
            <div style={{ marginBottom: '8px' }}>
              ✅ <strong>New pickup address input:</strong> Red pin icon with mic option
            </div>
            <div style={{ marginBottom: '8px' }}>
              ✅ <strong>Helper text in pickup:</strong> "Drag the Red Pin or enter pickup address..."
            </div>
            <div style={{ marginBottom: '8px' }}>
              ✅ <strong>Smaller destination textbox:</strong> Reduced font size and padding
            </div>
            <div style={{ marginBottom: '8px' }}>
              ✅ <strong>Better aligned controls:</strong> Improved spacing of refresh, arrow, and mic
            </div>
            <div style={{ marginBottom: '8px' }}>
              ✅ <strong>Removed message:</strong> "Drag the red pin to adjust your pickup location" will be removed
            </div>
          </div>
        </div>

        {/* MOCK MAP AREA */}
        <div style={{ 
          backgroundColor: '#e5e7eb', 
          height: '400px',
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#6b7280',
          fontSize: '16px',
          fontWeight: '500'
        }}>
          🗺️ Map Area (Preview Only)
          <br />
          <span style={{ fontSize: '12px', marginTop: '8px', display: 'block' }}>
            The red pin drag message will be removed from here
          </span>
        </div>

        {/* APPROVAL SECTION */}
        <div style={{ 
          backgroundColor: '#fef3c7', 
          border: '2px solid #f59e0b',
          padding: '16px',
          borderRadius: '16px', 
          marginTop: '16px',
          textAlign: 'center'
        }}>
          <h3 style={{ 
            fontSize: '16px', 
            fontWeight: '600', 
            marginBottom: '8px',
            color: '#92400e'
          }}>
            ⏳ Awaiting Your Approval
          </h3>
          <p style={{ 
            fontSize: '14px', 
            color: '#92400e',
            margin: 0
          }}>
            Please review the changes above and let me know if you'd like me to implement this design in the actual Rider App!
          </p>
        </div>
      </div>
    </div>
  );
}