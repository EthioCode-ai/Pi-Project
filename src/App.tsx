
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import RideManagement from './pages/RideManagement';
import DriverManagement from './pages/DriverManagement';
import Analytics from './pages/Analytics';
import Dispatch from './pages/Dispatch';
import Settings from './pages/Settings';
import RiderApp from './pages/RiderApp';
import RiderAuth from './pages/RiderAuth';
import Inbox from './pages/Inbox';
import Payment from './pages/Payment';
import Profile from './pages/Profile';
import RideHistory from './pages/RideHistory';
import './App.css';

export default function App() {
  return (
    <Router>
      <div className="app">
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/rides" element={<RideManagement />} />
            <Route path="/drivers" element={<DriverManagement />} />
            <Route path="/dispatch" element={<Dispatch />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/rider" element={<RiderApp />} />
            <Route path="/rider-auth" element={<RiderAuth />} />
            <Route path="/inbox" element={<Inbox />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/ride-history" element={<RideHistory />} />
          </Routes>
        </Layout>
      </div>
    </Router>
  );
}
