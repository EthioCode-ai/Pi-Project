
import React, { useState, useEffect } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Car, 
  Users, 
  MapPin, 
  BarChart3, 
  Settings,
  Activity,
  Zap,
  User,
  Menu,
  Inbox,
  CreditCard,
  UserCircle,
  Clock
} from 'lucide-react';

const Layout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifications, setNotifications] = useState(3);
  const location = useLocation();

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, current: false },
    { name: 'Live Dispatch', href: '/dispatch', icon: Activity, current: false },
    { name: 'Ride Management', href: '/rides', icon: Car, current: false },
    { name: 'Driver Management', href: '/drivers', icon: Users, current: false },
    { name: 'Rider Management', href: '/riders', icon: UserCircle, current: false },
    { name: 'Analytics', href: '/analytics', icon: BarChart3, current: false },
    { name: 'Ride History', href: '/history', icon: Clock, current: false },
    { name: 'Payments', href: '/payment', icon: CreditCard, current: false },
    { name: 'Inbox', href: '/inbox', icon: Inbox, current: false },
    { name: 'Settings', href: '/settings', icon: Settings, current: false },
  ];

  // Update current navigation item based on location
  const updatedNavigation = navigation.map(item => ({
    ...item,
    current: location.pathname === item.href || (location.pathname === '/' && item.href === '/dashboard')
  }));

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <div style={{ display: 'flex' }}>
        {/* Sidebar */}
        <div 
          style={{
            width: sidebarOpen ? '280px' : '80px',
            backgroundColor: 'white',
            borderRight: '1px solid #e2e8f0',
            transition: 'width 0.3s ease',
            position: 'fixed',
            height: '100vh',
            overflowY: 'auto',
            zIndex: 30
          }}
        >
          {/* Logo */}
          <div style={{ 
            padding: '24px 20px', 
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              backgroundColor: '#3b82f6',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px'
            }}>
              🚗
            </div>
            {sidebarOpen && (
              <div>
                <h1 style={{ 
                  fontSize: '20px', 
                  fontWeight: '700', 
                  color: '#1e293b',
                  margin: 0
                }}>
                  RideFlow
                </h1>
                <p style={{ 
                  fontSize: '12px', 
                  color: '#64748b',
                  margin: 0
                }}>
                  Admin Dashboard
                </p>
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav style={{ padding: '20px 0' }}>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {updatedNavigation.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.name} style={{ marginBottom: '4px' }}>
                    <Link
                      to={item.href}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px 20px',
                        margin: '0 12px',
                        borderRadius: '8px',
                        textDecoration: 'none',
                        backgroundColor: item.current ? '#eff6ff' : 'transparent',
                        color: item.current ? '#3b82f6' : '#64748b',
                        fontWeight: item.current ? '600' : '500',
                        fontSize: '14px',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        if (!item.current) {
                          e.currentTarget.style.backgroundColor = '#f1f5f9';
                          e.currentTarget.style.color = '#1e293b';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!item.current) {
                          e.currentTarget.style.backgroundColor = 'transparent';
                          e.currentTarget.style.color = '#64748b';
                        }
                      }}
                    >
                      <Icon size={20} />
                      {sidebarOpen && <span>{item.name}</span>}
                      {item.name === 'Inbox' && notifications > 0 && sidebarOpen && (
                        <span style={{
                          marginLeft: 'auto',
                          backgroundColor: '#ef4444',
                          color: 'white',
                          fontSize: '10px',
                          fontWeight: '600',
                          padding: '2px 6px',
                          borderRadius: '10px',
                          minWidth: '18px',
                          textAlign: 'center'
                        }}>
                          {notifications}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Bottom section */}
          <div style={{ 
            position: 'absolute', 
            bottom: '20px', 
            left: '20px', 
            right: '20px' 
          }}>
            {sidebarOpen && (
              <div style={{
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                padding: '16px',
                border: '1px solid #e2e8f0'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <Zap size={16} color="#10b981" />
                  <span style={{ fontSize: '12px', fontWeight: '600', color: '#10b981' }}>
                    System Status
                  </span>
                </div>
                <p style={{ fontSize: '11px', color: '#64748b', margin: 0 }}>
                  All systems operational
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div 
          style={{
            marginLeft: sidebarOpen ? '280px' : '80px',
            flex: 1,
            transition: 'margin-left 0.3s ease'
          }}
        >
          {/* Header */}
          <header style={{
            backgroundColor: 'white',
            borderBottom: '1px solid #e2e8f0',
            padding: '16px 32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                style={{
                  padding: '8px',
                  backgroundColor: 'transparent',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Menu size={20} color="#64748b" />
              </button>
              <div>
                <h2 style={{ 
                  fontSize: '24px', 
                  fontWeight: '700', 
                  color: '#1e293b',
                  margin: 0
                }}>
                  {updatedNavigation.find(item => item.current)?.name || 'Dashboard'}
                </h2>
                <p style={{ 
                  fontSize: '14px', 
                  color: '#64748b',
                  margin: 0
                }}>
                  Welcome back to RideFlow Admin
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {/* Quick Stats */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>142</div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Active Rides</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#10b981' }}>89</div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Online Drivers</div>
                </div>
              </div>

              {/* User Menu */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '8px 16px',
                backgroundColor: '#f8fafc',
                borderRadius: '50px',
                border: '1px solid #e2e8f0'
              }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  backgroundColor: '#3b82f6',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '14px',
                  fontWeight: '600'
                }}>
                  AD
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>
                    Admin User
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    System Administrator
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main style={{ padding: '32px' }}>
            <Outlet />
          </main>
        </div>
      </div>

      <style>
        {`
          .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 24px;
            margin-bottom: 32px;
          }

          .stat-card {
            background: white;
            border-radius: 16px;
            padding: 24px;
            border: 1px solid #e2e8f0;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          }

          .stat-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 16px;
          }

          .stat-title {
            font-size: 14px;
            font-weight: 600;
            color: #64748b;
          }

          .stat-icon {
            width: 48px;
            height: 48px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .stat-value {
            font-size: 32px;
            font-weight: 700;
            color: #1e293b;
            margin-bottom: 8px;
          }

          .stat-change {
            display: flex;
            align-items: center;
            gap: 4px;
            font-size: 12px;
            font-weight: 600;
          }

          .stat-change.positive {
            color: #10b981;
          }

          .stat-change.negative {
            color: #ef4444;
          }

          .dashboard-grid {
            display: grid;
            grid-template-columns: 2fr 1fr;
            gap: 24px;
          }

          .chart-card {
            background: white;
            border-radius: 16px;
            padding: 24px;
            border: 1px solid #e2e8f0;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          }

          .chart-title {
            font-size: 18px;
            font-weight: 700;
            color: #1e293b;
            margin-bottom: 20px;
          }

          .activity-feed {
            background: white;
            border-radius: 16px;
            padding: 24px;
            border: 1px solid #e2e8f0;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          }

          .activity-header {
            margin-bottom: 20px;
          }

          .activity-list {
            display: flex;
            flex-direction: column;
            gap: 16px;
          }

          .activity-item {
            display: flex;
            align-items: flex-start;
            gap: 12px;
          }

          .activity-avatar {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: #f1f5f9;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            font-weight: 600;
            color: #64748b;
            flex-shrink: 0;
          }

          .activity-content {
            flex: 1;
          }

          .activity-text {
            font-size: 14px;
            color: #1e293b;
            margin-bottom: 4px;
          }

          .activity-time {
            font-size: 12px;
            color: #64748b;
          }

          @media (max-width: 768px) {
            .dashboard-grid {
              grid-template-columns: 1fr;
            }
            
            .stats-grid {
              grid-template-columns: 1fr;
            }
          }
        `}
      </style>
    </div>
  );
};

export default Layout;
