import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Car, 
  MapPin, 
  BarChart3, 
  Settings, 
  CreditCard, 
  User, 
  Mail,
  Menu,
  X
} from 'lucide-react';

export default function Layout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: Users, label: 'Drivers', path: '/drivers' },
    { icon: Users, label: 'Riders', path: '/riders' },
    { icon: Car, label: 'Rides', path: '/rides' },
    { icon: BarChart3, label: 'Analytics', path: '/analytics' },
    { icon: MapPin, label: 'Dispatch', path: '/dispatch' },
    { icon: Settings, label: 'Settings', path: '/settings' },
    { icon: CreditCard, label: 'Payment', path: '/payment' },
    { icon: User, label: 'Profile', path: '/profile' },
    { icon: Mail, label: 'Inbox', path: '/inbox' }
  ];

  return (
    <div className="layout">
      {/* Sidebar */}
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div style={{ padding: '20px', borderBottom: '1px solid #334155' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: '700',
              fontSize: '16px'
            }}>
              R
            </div>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: 'white', margin: 0 }}>
                RideFlow
              </h2>
              <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0 }}>
                Admin Dashboard
              </p>
            </div>
          </div>
        </div>

        <nav style={{ padding: '20px 0' }}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || 
              (item.path === '/' && location.pathname === '/dashboard');

            return (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 20px',
                  color: isActive ? '#3b82f6' : '#94a3b8',
                  textDecoration: 'none',
                  backgroundColor: isActive ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                  borderRight: isActive ? '3px solid #3b82f6' : '3px solid transparent',
                  fontSize: '14px',
                  fontWeight: isActive ? '600' : '500',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'rgba(148, 163, 184, 0.1)';
                    e.currentTarget.style.color = '#e2e8f0';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = '#94a3b8';
                  }
                }}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Header */}
        <header className="header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{
                display: 'none',
                background: 'none',
                border: 'none',
                color: '#64748b',
                cursor: 'pointer',
                padding: '8px'
              }}
              className="mobile-menu-btn"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <div>
              <h1 style={{ fontSize: '20px', fontWeight: '600', color: '#1e293b', margin: 0 }}>
                Welcome back, Admin
              </h1>
              <p style={{ fontSize: '14px', color: '#64748b', margin: 0 }}>
                Here's what's happening with your platform today.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: '600',
              fontSize: '14px'
            }}>
              A
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="content">
          <Outlet />
        </main>
      </div>

      <style>
        {`
          .layout {
            display: flex;
            min-height: 100vh;
            background-color: #f8fafc;
          }

          .sidebar {
            width: 280px;
            background-color: #1e293b;
            border-right: 1px solid #334155;
            transition: width 0.3s ease;
            position: fixed;
            height: 100vh;
            overflow-y: auto;
            z-index: 30;
            display: flex;
            flex-direction: column;
          }

          .sidebar.open {
            width: 80px;
          }

          .sidebar.open > nav > a > span {
            display: none;
          }
          
          .sidebar.open > div > div > div:nth-child(2) {
            display: none;
          }

          .sidebar.open > div > div {
            padding: 20px 15px !important;
          }
          
          .sidebar.open > nav > a {
            justify-content: center;
          }

          .sidebar.open > nav > a > svg {
            margin-right: 0 !important;
          }

          .main-content {
            flex: 1;
            margin-left: 280px;
            transition: margin-left 0.3s ease;
          }

          .main-content.open {
            margin-left: 80px;
          }

          .header {
            background-color: white;
            border-bottom: 1px solid #e2e8f0;
            padding: 16px 32px;
            display: flex;
            align-items: center;
            justify-content: space-between;
          }
          
          .content {
            padding: 32px;
          }

          .mobile-menu-btn {
            display: none;
          }

          @media (max-width: 768px) {
            .sidebar {
              transform: translateX(-100%);
              position: fixed;
              top: 0;
              left: 0;
              z-index: 40;
            }
            .sidebar.open {
              transform: translateX(0);
            }

            .main-content {
              margin-left: 0;
            }

            .mobile-menu-btn {
              display: block;
            }
          }
        `}
      </style>
    </div>
  );
}