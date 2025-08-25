
import React, { useState } from 'react';
import { Search, Filter, Download, Eye, Phone, MessageSquare, Star, MapPin, Clock, Car, AlertTriangle, TrendingUp, Award } from 'lucide-react';

interface Driver {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'online' | 'offline' | 'busy' | 'break';
  rating: number;
  totalRides: number;
  completionRate: number;
  location: string;
  vehicleType: string;
  vehiclePlate: string;
  earnings: {
    today: number;
    week: number;
    month: number;
  };
  performance: {
    acceptanceRate: number;
    cancelRate: number;
    avgResponseTime: number;
    customerRating: number;
  };
  aiInsights: {
    demandScore: number;
    efficiencyRating: string;
    suggestedActions: string[];
  };
  joinDate: string;
  lastActive: string;
  documentsVerified: boolean;
  backgroundCheck: 'pending' | 'approved' | 'rejected';
}

const DriverManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const drivers: Driver[] = [
    {
      id: 'D001',
      name: 'Sarah Wilson',
      email: 'sarah.wilson@email.com',
      phone: '+1 (555) 123-4567',
      status: 'online',
      rating: 4.8,
      totalRides: 1247,
      completionRate: 96.5,
      location: 'Downtown District',
      vehicleType: 'Toyota Camry 2020',
      vehiclePlate: 'ABC-123',
      earnings: {
        today: 187.50,
        week: 1243.75,
        month: 4825.30
      },
      performance: {
        acceptanceRate: 94,
        cancelRate: 2.1,
        avgResponseTime: 45,
        customerRating: 4.8
      },
      aiInsights: {
        demandScore: 89,
        efficiencyRating: 'Excellent',
        suggestedActions: ['Focus on airport routes during peak hours', 'Consider extending hours on weekends']
      },
      joinDate: '2023-03-15',
      lastActive: '2 minutes ago',
      documentsVerified: true,
      backgroundCheck: 'approved'
    },
    {
      id: 'D002',
      name: 'Mike Rodriguez',
      email: 'mike.r@email.com',
      phone: '+1 (555) 987-6543',
      status: 'busy',
      rating: 4.6,
      totalRides: 892,
      completionRate: 94.2,
      location: 'Airport Terminal',
      vehicleType: 'Honda Civic 2021',
      vehiclePlate: 'XYZ-789',
      earnings: {
        today: 145.25,
        week: 987.60,
        month: 3654.80
      },
      performance: {
        acceptanceRate: 88,
        cancelRate: 3.2,
        avgResponseTime: 52,
        customerRating: 4.6
      },
      aiInsights: {
        demandScore: 76,
        efficiencyRating: 'Good',
        suggestedActions: ['Improve response time', 'Target business district during lunch hours']
      },
      joinDate: '2023-05-22',
      lastActive: 'Active now',
      documentsVerified: true,
      backgroundCheck: 'approved'
    },
    {
      id: 'D003',
      name: 'Lisa Chen',
      email: 'lisa.chen@email.com',
      phone: '+1 (555) 456-7890',
      status: 'offline',
      rating: 4.9,
      totalRides: 1583,
      completionRate: 98.1,
      location: 'Business District',
      vehicleType: 'Tesla Model 3',
      vehiclePlate: 'ECO-456',
      earnings: {
        today: 0,
        week: 1456.90,
        month: 5234.75
      },
      performance: {
        acceptanceRate: 96,
        cancelRate: 1.2,
        avgResponseTime: 38,
        customerRating: 4.9
      },
      aiInsights: {
        demandScore: 95,
        efficiencyRating: 'Outstanding',
        suggestedActions: ['Continue current performance', 'Consider mentor role for new drivers']
      },
      joinDate: '2022-11-08',
      lastActive: '3 hours ago',
      documentsVerified: true,
      backgroundCheck: 'approved'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return '#10b981';
      case 'busy': return '#f59e0b';
      case 'break': return '#8b5cf6';
      case 'offline': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }} />;
      case 'busy': return <Car size={12} color="#f59e0b" />;
      case 'break': return <Clock size={12} color="#8b5cf6" />;
      case 'offline': return <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#6b7280' }} />;
      default: return null;
    }
  };

  const handleViewDetails = (driver: Driver) => {
    setSelectedDriver(driver);
    setShowDetails(true);
  };

  return (
    <div>
      {/* Header Stats */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '20px', 
        marginBottom: '24px' 
      }}>
        {[
          { label: 'Total Drivers', value: '1,247', change: '+12%', icon: Car, color: '#3b82f6' },
          { label: 'Online Now', value: '342', change: '+8%', icon: MapPin, color: '#10b981' },
          { label: 'Avg Rating', value: '4.7', change: '+0.2', icon: Star, color: '#f59e0b' },
          { label: 'Active Rides', value: '89', change: '-3%', icon: TrendingUp, color: '#8b5cf6' }
        ].map((stat, index) => (
          <div key={index} style={{
            background: 'white',
            padding: '24px',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: `${stat.color}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <stat.icon size={24} color={stat.color} />
              </div>
              <span style={{ 
                fontSize: '12px', 
                color: stat.change.startsWith('+') ? '#10b981' : '#ef4444',
                fontWeight: 600 
              }}>
                {stat.change}
              </span>
            </div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
              {stat.value}
            </div>
            <div style={{ fontSize: '14px', color: '#64748b' }}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* Filters and Search */}
      <div style={{ 
        background: 'white', 
        padding: '24px', 
        borderRadius: '12px', 
        marginBottom: '24px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e2e8f0'
      }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search size={20} style={{ 
              position: 'absolute', 
              left: '12px', 
              top: '50%', 
              transform: 'translateY(-50%)',
              color: '#6b7280'
            }} />
            <input
              type="text"
              placeholder="Search drivers by name, ID, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px 12px 44px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px'
              }}
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '12px 16px',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '14px',
              backgroundColor: 'white'
            }}
          >
            <option value="all">All Status</option>
            <option value="online">Online</option>
            <option value="busy">Busy</option>
            <option value="offline">Offline</option>
            <option value="break">On Break</option>
          </select>

          <button className="btn btn-secondary">
            <Filter size={16} />
            More Filters
          </button>

          <button className="btn btn-primary">
            <Download size={16} />
            Export
          </button>
        </div>
      </div>

      {/* Drivers Table */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e2e8f0',
        overflow: 'hidden'
      }}>
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #e2e8f0',
          background: '#f8fafc'
        }}>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
            Driver Directory ({drivers.length})
          </h3>
        </div>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: '14px' }}>
                  Driver
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: '14px' }}>
                  Status
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: '14px' }}>
                  Performance
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: '14px' }}>
                  Today's Earnings
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: '14px' }}>
                  AI Insights
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: '14px' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {drivers.map((driver) => (
                <tr key={driver.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '50%',
                        backgroundColor: '#e2e8f0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '16px',
                        fontWeight: 600,
                        color: '#64748b'
                      }}>
                        {driver.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: '2px' }}>
                          {driver.name}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                          ID: {driver.id} • {driver.vehicleType}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                          {driver.location}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      {getStatusIcon(driver.status)}
                      <span style={{
                        fontSize: '14px',
                        fontWeight: 500,
                        color: getStatusColor(driver.status),
                        textTransform: 'capitalize'
                      }}>
                        {driver.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      {driver.lastActive}
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                      <Star size={14} color="#f59e0b" fill="#f59e0b" />
                      <span style={{ fontWeight: 600, color: '#1e293b' }}>
                        {driver.rating}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '2px' }}>
                      {driver.totalRides} rides • {driver.completionRate}% completion
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      {driver.performance.acceptanceRate}% acceptance
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '16px', marginBottom: '4px' }}>
                      ${driver.earnings.today.toFixed(2)}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      Week: ${driver.earnings.week.toFixed(2)}
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                      <TrendingUp size={14} color="#10b981" />
                      <span style={{ fontWeight: 600, color: '#1e293b' }}>
                        {driver.aiInsights.demandScore}/100
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', marginBottom: '4px' }}>
                      <span style={{
                        padding: '2px 6px',
                        borderRadius: '4px',
                        backgroundColor: driver.aiInsights.efficiencyRating === 'Outstanding' ? '#dcfce7' : 
                                        driver.aiInsights.efficiencyRating === 'Excellent' ? '#dbeafe' : '#fef3c7',
                        color: driver.aiInsights.efficiencyRating === 'Outstanding' ? '#166534' : 
                               driver.aiInsights.efficiencyRating === 'Excellent' ? '#1e40af' : '#92400e',
                        fontSize: '11px',
                        fontWeight: 500
                      }}>
                        {driver.aiInsights.efficiencyRating}
                      </span>
                    </div>
                    <div style={{ fontSize: '10px', color: '#64748b' }}>
                      {driver.aiInsights.suggestedActions.length} AI suggestions
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button 
                        onClick={() => handleViewDetails(driver)}
                        style={{
                          padding: '6px 12px',
                          background: '#3b82f6',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          fontSize: '12px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <Eye size={14} />
                        View
                      </button>
                      <button 
                        style={{
                          padding: '6px 12px',
                          background: '#10b981',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          fontSize: '12px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <Phone size={14} />
                        Call
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Driver Details Modal */}
      {showDetails && selectedDriver && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            width: '90%',
            maxWidth: '800px',
            maxHeight: '90%',
            overflow: 'auto',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{
              padding: '24px',
              borderBottom: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 700 }}>
                Driver Details - {selectedDriver.name}
              </h2>
              <button
                onClick={() => setShowDetails(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                ×
              </button>
            </div>
            
            <div style={{ padding: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                {/* Basic Info */}
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>
                    Basic Information
                  </h3>
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>EMAIL</div>
                    <div>{selectedDriver.email}</div>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>PHONE</div>
                    <div>{selectedDriver.phone}</div>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>VEHICLE</div>
                    <div>{selectedDriver.vehicleType} ({selectedDriver.vehiclePlate})</div>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>JOIN DATE</div>
                    <div>{selectedDriver.joinDate}</div>
                  </div>
                </div>

                {/* Performance Metrics */}
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>
                    Performance Metrics
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
                      <div style={{ fontSize: '20px', fontWeight: 700, color: '#1e293b' }}>
                        {selectedDriver.performance.acceptanceRate}%
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Acceptance Rate</div>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
                      <div style={{ fontSize: '20px', fontWeight: 700, color: '#1e293b' }}>
                        {selectedDriver.performance.cancelRate}%
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Cancel Rate</div>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
                      <div style={{ fontSize: '20px', fontWeight: 700, color: '#1e293b' }}>
                        {selectedDriver.performance.avgResponseTime}s
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Avg Response</div>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
                      <div style={{ fontSize: '20px', fontWeight: 700, color: '#1e293b' }}>
                        {selectedDriver.performance.customerRating}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Customer Rating</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Insights */}
              <div style={{ marginTop: '24px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Award size={20} color="#8b5cf6" />
                  AI-Powered Insights
                </h3>
                <div style={{ background: '#faf5ff', padding: '16px', borderRadius: '12px', border: '1px solid #e9d5ff' }}>
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#7c3aed', marginBottom: '4px' }}>
                      Demand Score: {selectedDriver.aiInsights.demandScore}/100
                    </div>
                    <div style={{ fontSize: '14px', color: '#6b7280' }}>
                      Efficiency Rating: {selectedDriver.aiInsights.efficiencyRating}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b', marginBottom: '8px' }}>
                      AI Recommendations:
                    </div>
                    {selectedDriver.aiInsights.suggestedActions.map((action, index) => (
                      <div key={index} style={{ 
                        fontSize: '14px', 
                        color: '#4b5563', 
                        marginBottom: '4px',
                        paddingLeft: '16px',
                        position: 'relative'
                      }}>
                        <div style={{
                          position: 'absolute',
                          left: '6px',
                          top: '8px',
                          width: '4px',
                          height: '4px',
                          borderRadius: '50%',
                          backgroundColor: '#8b5cf6'
                        }} />
                        {action}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ 
                display: 'flex', 
                gap: '12px', 
                marginTop: '24px',
                paddingTop: '24px',
                borderTop: '1px solid #e2e8f0'
              }}>
                <button className="btn btn-primary">
                  <Phone size={16} />
                  Call Driver
                </button>
                <button className="btn btn-secondary">
                  <MessageSquare size={16} />
                  Send Message
                </button>
                <button style={{
                  padding: '10px 20px',
                  background: '#f59e0b',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px',
                  fontWeight: 500
                }}>
                  <AlertTriangle size={16} />
                  Send Warning
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DriverManagement;
import React from 'react';

const DriverManagement: React.FC = () => {
  return (
    <div style={{ padding: '20px' }}>
      <h2>Driver Management</h2>
      <p>Manage drivers, view their status, and handle driver onboarding.</p>
    </div>
  );
};

export default DriverManagement;
