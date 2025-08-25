import React from 'react';

const Payment: React.FC = () => {
  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px', color: '#1e293b' }}>
        Payment Management
      </h1>
      <p style={{ color: '#64748b', marginBottom: '32px' }}>
        Manage payment methods, view transaction history, and handle billing
      </p>

      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
      }}>
        <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '16px' }}>
          Payment Dashboard
        </h2>
        <p style={{ color: '#64748b' }}>
          Payment management features will be implemented here.
        </p>
      </div>
    </div>
  );
};

export default Payment;

export default Payment;