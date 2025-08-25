import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Simple test component
function TestPage() {
  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <h1>🚗 RideShare App is Working!</h1>
      <p>Your React app is now rendering successfully.</p>
      <div style={{ marginTop: '20px' }}>
        <a href="/rider" style={{ color: 'blue', textDecoration: 'underline' }}>
          Go to Rider App →
        </a>
      </div>
    </div>
  );
}

// Simple rider component for testing
function SimpleRider() {
  return (
    <div style={{ padding: '20px', backgroundColor: '#f0f0f0', minHeight: '100vh' }}>
      <h2>🗺️ Rider App</h2>
      <p>This is where your maps and ride booking would go.</p>
      <button style={{ padding: '10px 20px', marginTop: '10px' }}>Book a Ride</button>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<TestPage />} />
        <Route path="/rider" element={<SimpleRider />} />
      </Routes>
    </Router>
  );
}