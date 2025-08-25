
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
        <Routes>
          {/* Rider routes without layout */}
          <Route path="/rider" element={<RiderApp />} />
          <Route path="/rider-auth" element={<RiderAuth />} />
          
          {/* Admin/Dashboard routes with layout */}
          <Route path="/" element={
            <Layout>
              <Navigate to="/dashboard" replace />
            </Layout>
          } />
          <Route path="/dashboard" element={
            <Layout>
              <Dashboard />
            </Layout>
          } />
          <Route path="/rides" element={
            <Layout>
              <RideManagement />
            </Layout>
          } />
          <Route path="/drivers" element={
            <Layout>
              <DriverManagement />
            </Layout>
          } />
          <Route path="/dispatch" element={
            <Layout>
              <Dispatch />
            </Layout>
          } />
          <Route path="/analytics" element={
            <Layout>
              <Analytics />
            </Layout>
          } />
          <Route path="/settings" element={
            <Layout>
              <Settings />
            </Layout>
          } />
          <Route path="/inbox" element={
            <Layout>
              <Inbox />
            </Layout>
          } />
          <Route path="/payment" element={
            <Layout>
              <Payment />
            </Layout>
          } />
          <Route path="/profile" element={
            <Layout>
              <Profile />
            </Layout>
          } />
          <Route path="/ride-history" element={
            <Layout>
              <RideHistory />
            </Layout>
          } />
        </Routes>
      </div>
    </Router>
  );
}
