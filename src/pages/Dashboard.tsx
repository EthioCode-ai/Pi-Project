import React from 'react';
import { 
  Users, 
  Car, 
  DollarSign, 
  TrendingUp,
  MapPin,
  Clock,
  Star
} from 'lucide-react';
import QRCodeGenerator from '../components/QRCodeGenerator';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard: React.FC = () => {
  // Mock data - in real app this would come from API
  const stats = [
    {
      title: 'Active Rides',
      value: '142',
      change: '+12% from yesterday',
      positive: true,
      icon: Car,
      color: '#3b82f6'
    },
    {
      title: 'Online Drivers',
      value: '89',
      change: '+5% from yesterday',
      positive: true,
      icon: Users,
      color: '#10b981'
    },
    {
      title: "Today's Revenue",
      value: '$12,847',
      change: '+18% from yesterday',
      positive: true,
      icon: DollarSign,
      color: '#f59e0b'
    },
    {
      title: 'Avg Wait Time',
      value: '3.2 min',
      change: '-8% from yesterday',
      positive: true,
      icon: Clock,
      color: '#8b5cf6'
    }
  ];

  const chartData = [
    { time: '00:00', rides: 12 },
    { time: '04:00', rides: 8 },
    { time: '08:00', rides: 45 },
    { time: '12:00', rides: 78 },
    { time: '16:00', rides: 92 },
    { time: '20:00', rides: 67 },
    { time: '23:59', rides: 34 }
  ];

  const activities = [
    { id: 1, user: 'Driver D042', action: 'completed ride #1234', time: '2 min ago', avatar: 'D' },
    { id: 2, user: 'Rider R089', action: 'requested ride to Airport', time: '5 min ago', avatar: 'R' },
    { id: 3, user: 'Driver D021', action: 'went online', time: '8 min ago', avatar: 'D' },
    { id: 4, user: 'System', action: 'surge pricing activated in Downtown', time: '12 min ago', avatar: 'S' },
  ];

  // Dynamically get the Replit domain
  const replitDomain = window.location.hostname;
  const riderAppUrl = `https://${replitDomain}/rider`;
  const driverAppUrl = `https://${replitDomain}/driver`;

  return (
    <div>
      {/* Stats Grid */}
      <div className="stats-grid">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="stat-card">
              <div className="stat-header">
                <span className="stat-title">{stat.title}</span>
                <div className="stat-icon" style={{ backgroundColor: `${stat.color}20`, color: stat.color }}>
                  <Icon size={24} />
                </div>
              </div>
              <div className="stat-value">{stat.value}</div>
              <div className={`stat-change ${stat.positive ? 'positive' : 'negative'}`}>
                <TrendingUp size={12} />
                {stat.change}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts and Activity Feed */}
      <div className="dashboard-grid">
        <div className="chart-card">
          <h3 className="chart-title">Rides Today</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="rides" 
                stroke="#3b82f6" 
                strokeWidth={3}
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="activity-feed">
          <div className="activity-header">
            <h3 className="chart-title">Recent Activity</h3>
          </div>
          <div className="activity-list">
            {activities.map((activity) => (
              <div key={activity.id} className="activity-item">
                <div className="activity-avatar">
                  {activity.avatar}
                </div>
                <div className="activity-content">
                  <div className="activity-text">
                    <strong>{activity.user}</strong> {activity.action}
                  </div>
                  <div className="activity-time">{activity.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* QR Code for Rider App */}
        <div className="qr-code-card">
          <h3 className="chart-title">Rider App QR Code</h3>
          <QRCodeGenerator url={riderAppUrl} /> 
        </div>

        {/* QR Code for Driver App */}
        <div className="qr-code-card">
          <h3 className="chart-title">Driver App QR Code</h3>
          <QRCodeGenerator url={driverAppUrl} /> 
        </div>
      </div>
    </div>
  );
};

export default Dashboard;