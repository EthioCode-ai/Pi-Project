
import React from 'react';
import { 
  Car, 
  Users, 
  DollarSign, 
  TrendingUp,
  MapPin,
  Clock,
  User
} from 'lucide-react';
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

  const recentActivity = [
    {
      id: 1,
      type: 'ride_completed',
      message: 'John D. completed ride to Downtown',
      time: '2 minutes ago',
      avatar: 'JD'
    },
    {
      id: 2,
      type: 'driver_online',
      message: 'Sarah M. came online in North District',
      time: '5 minutes ago',
      avatar: 'SM'
    },
    {
      id: 3,
      type: 'ride_requested',
      message: 'New ride request from Airport Terminal',
      time: '7 minutes ago',
      avatar: 'RR'
    },
    {
      id: 4,
      type: 'payment_processed',
      message: 'Payment of $24.50 processed successfully',
      time: '12 minutes ago',
      avatar: 'PP'
    }
  ];

  return (
    <div>
      {/* Stats Grid */}
      <div className="stats-grid">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="stat-card">
              <div className="stat-header">
                <div className="stat-title">{stat.title}</div>
                <div 
                  className="stat-icon"
                  style={{ backgroundColor: `${stat.color}15`, color: stat.color }}
                >
                  <Icon size={20} />
                </div>
              </div>
              <div className="stat-value">{stat.value}</div>
              <div className={`stat-change ${stat.positive ? 'positive' : 'negative'}`}>
                <TrendingUp size={16} />
                {stat.change}
              </div>
            </div>
          );
        })}
      </div>

      {/* Dashboard Grid */}
      <div className="dashboard-grid">
        {/* Rides Chart */}
        <div className="chart-card">
          <h3 className="chart-title">Rides Over Time (Today)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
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

        {/* Recent Activity */}
        <div className="activity-feed">
          <div className="activity-header">
            <h3 className="chart-title">Recent Activity</h3>
          </div>
          <div className="activity-list">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="activity-item">
                <div className="activity-avatar">
                  {activity.avatar}
                </div>
                <div className="activity-content">
                  <div className="activity-text">{activity.message}</div>
                  <div className="activity-time">{activity.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
import React from 'react';
import { Car, Users, DollarSign, Clock, TrendingUp, MapPin } from 'lucide-react';

const Dashboard: React.FC = () => {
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

  return (
    <div style={{ padding: '20px' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>
        Dashboard Overview
      </h1>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
        gap: '20px',
        marginBottom: '30px'
      }}>
        {stats.map((stat, index) => (
          <div key={index} style={{
            background: 'white',
            padding: '20px',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            border: '1px solid #e5e7eb'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ color: '#6b7280', fontSize: '14px', margin: '0 0 8px 0' }}>
                  {stat.title}
                </p>
                <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 4px 0' }}>
                  {stat.value}
                </p>
                <p style={{ 
                  fontSize: '12px', 
                  color: stat.positive ? '#10b981' : '#ef4444',
                  margin: 0
                }}>
                  {stat.change}
                </p>
              </div>
              <div style={{
                padding: '8px',
                borderRadius: '8px',
                backgroundColor: stat.color + '20'
              }}>
                <stat.icon size={20} color={stat.color} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ 
        background: 'white', 
        padding: '20px', 
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        border: '1px solid #e5e7eb'
      }}>
        <h3 style={{ margin: '0 0 20px 0' }}>Recent Activity</h3>
        <div style={{ color: '#6b7280' }}>
          Real-time ride tracking and analytics will appear here...
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
