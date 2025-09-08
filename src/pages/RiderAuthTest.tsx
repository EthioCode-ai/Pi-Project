import React from 'react';

export default function RiderAuthTest() {
  return (
    <div style={{
      maxWidth: '450px',
      margin: '0 auto',
      minHeight: '100vh',
      backgroundColor: '#f8fafc',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      padding: '20px'
    }}>
      <div style={{
        background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
        color: 'white',
        padding: '20px',
        textAlign: 'center',
        borderRadius: '12px'
      }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', margin: '0 0 8px 0' }}>
          π Rider Auth Test
        </h1>
        <p style={{ fontSize: '16px', opacity: 0.9, margin: 0 }}>
          This page is working! The routing is functional.
        </p>
      </div>

      <div style={{ padding: '32px 24px' }}>
        <h2>✅ Component Successfully Loaded</h2>
        <p>If you can see this message, the routing and component system is working correctly.</p>
        
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '12px',
          marginTop: '20px',
          border: '1px solid #e5e7eb'
        }}>
          <h3>Next Steps:</h3>
          <ul>
            <li>✅ Routing: Working</li>
            <li>✅ Component: Loading</li>
            <li>❓ Original RiderAuth: Needs debugging</li>
          </ul>
        </div>
      </div>
    </div>
  );
}