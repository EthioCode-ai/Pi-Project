import React, { useState, useEffect } from 'react'; // Added useState and useEffect imports
import { Link, useLocation } from 'react-router-dom';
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
  Menu, // Import Menu icon
  Inbox,
  CreditCard,
  UserCircle,
  Clock
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('/dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // State to manage mobile menu

  useEffect(() => {
    setActiveTab(location.pathname);
  }, [location]);

  const toggleMobileMenu = () => { // Function to toggle mobile menu
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/dispatch', icon: MapPin, label: 'Live Dispatch' },
    { path: '/rides', icon: Car, label: 'Ride Management' },
    { path: '/drivers', icon: Users, label: 'Driver Management' },
    { path: '/analytics', icon: BarChart3, label: 'Analytics' },
    { path: '/settings', icon: Settings, label: 'Settings' },
    { path: '/inbox', icon: Inbox, label: 'Inbox' }, // Added inbox link
    { path: '/payment', icon: CreditCard, label: 'Payment' }, // Added payment link
    { path: '/profile', icon: UserCircle, label: 'Profile' }, // Added profile link
    { path: '/ride-history', icon: Clock, label: 'Ride History' }, // Added ride history link
    { path: '/rider', icon: null, label: 'Rider App' }, // Added rider app link
    { path: '/rider-auth', icon: User, label: 'Rider Auth' } // Added rider auth link
  ];

  return (
    <div className="layout">
      <aside className={`sidebar ${isMobileMenuOpen ? 'open' : ''}`}> {/* Conditionally apply 'open' class */}
        <div className="sidebar-header">
          <div className="logo">
            <Zap size={32} />
            RideFlow Admin
          </div>
        </div>
        <nav className="nav-menu">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              >
                {Icon ? <Icon size={20} /> : <span style={{ fontSize: '20px' }}>📱</span>}
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="main-content">
        <header className="header">
          <h1 className="header-title">
            {navItems.find(item => item.path === location.pathname)?.label || 'Dashboard'}
          </h1>
          <div className="header-actions">
            {/* Hamburger menu button */}
            <button 
              onClick={toggleMobileMenu}
              style={{
                background: 'none',
                border: 'none',
                color: 'white',
                cursor: 'pointer',
                padding: '8px'
              }}
            >
              <Menu size={20} />
            </button>
            <div className="status-badge">
              <Activity size={16} />
              System Online
            </div>
          </div>
        </header>
        <div className="content">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;