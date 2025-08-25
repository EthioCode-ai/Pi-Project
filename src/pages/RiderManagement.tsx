
import React, { useState } from 'react';
import { Search, Filter, Download, Eye, Phone, MessageSquare, Star, MapPin, Clock, Users, TrendingUp, Heart, AlertTriangle } from 'lucide-react';

interface Rider {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'active' | 'inactive' | 'suspended';
  rating: number;
  totalRides: number;
  joinDate: string;
  lastRide: string;
  preferredLocation: string;
  spending: {
    today: number;
    week: number;
    month: number;
    total: number;
  };
  behavior: {
    avgRideDistance: number;
    avgRideValue: number;
    cancelRate: number;
    noShowRate: number;
    tipAverage: number;
  };
  aiInsights: {
    loyaltyScore: number;
    riskLevel: 'low' | 'medium' | 'high';
    churnProbability: number;
    suggestedOffers: string[];
    preferredTimes: string[];
  };
  paymentMethods: string[];
  emergencyContact?: string;
  verificationStatus: 'verified' | 'pending' | 'unverified';
}

const RiderManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRider, setSelectedRider] = useState<Rider | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const riders: Rider[] = [
    {
      id: 'R001',
      name: 'John Doe',
      email: 'john.doe@email.com',
      phone: '+1 (555) 123-4567',
      status: 'active',
      rating: 4.8,
      totalRides: 89,
      joinDate: '2023-06-15',
      lastRide: '2 hours ago',
      preferredLocation: 'Downtown District',
      spending: {
        today: 24.50,
        week: 147.80,
        month: 623.45,
        total: 2847.90
      },
      behavior: {
        avgRideDistance: 5.2,
        avgRideValue: 18.75,
        cancelRate: 3.2,
        noShowRate: 1.1,
        tipAverage: 4.50
      },
      aiInsights: {
        loyaltyScore: 87,
        riskLevel: 'low',
        churnProbability: 12,
        suggestedOffers: ['Weekend discount 15%', 'Airport rides bonus'],
        preferredTimes: ['Weekday evenings', 'Weekend mornings']
      },
      paymentMethods: ['Credit Card *4567', 'PayPal'],
      emergencyContact: '+1 (555) 987-6543',
      verificationStatus: 'verified'
    },
    {
      id: 'R002',
      name: 'Jane Smith',
      email: 'jane.smith@email.com',
      phone: '+1 (555) 987-6543',
      status: 'active',
      rating: 4.6,
      totalRides: 156,
      joinDate: '2023-02-28',
      lastRide: '1 day ago',
      preferredLocation: 'Business District',
      spending: {
        today: 0,
        week: 89.25,
        month: 456.80,
        total: 3654.20
      },
      behavior: {
        avgRideDistance: 3.8,
        avgRideValue: 15.60,
        cancelRate: 2.1,
        noShowRate: 0.8,
        tipAverage: 3.75
      },
      aiInsights: {
        loyaltyScore: 92,
        riskLevel: 'low',
        churnProbability: 8,
        suggestedOffers: ['Business hours package', 'Monthly subscription 20% off'],
        preferredTimes: ['Weekday mornings', 'Lunch hours']
      },
      paymentMethods: ['Credit Card *8901', 'Apple Pay'],
      emergencyContact: '+1 (555) 456-7890',
      verificationStatus: 'verified'
    },
    {
      id: 'R003',
      name: 'Bob Brown',
      email: 'bob.brown@email.com',
      phone: '+1 (555) 456-7890',
      status: 'inactive',
      rating: 4.2,
      totalRides: 23,
      joinDate: '2023-11-10',
      lastRide: '2 weeks ago',
      preferredLocation: 'Airport Terminal',
      spending: {
        today: 0,
        week: 0,
        month: 0,
        total: 287.45
      },
      behavior: {
        avgRideDistance: 12.5,
        avgRideValue: 28.90,
        cancelRate: 8.7,
        noShowRate: 4.3,
        tipAverage: 2.10
      },
      aiInsights: {
        loyaltyScore: 34,
        riskLevel: 'high',
        churnProbability: 78,
        suggestedOffers: ['Win-back 50% discount', 'Free airport pickup'],
        preferredTimes: ['Weekend evenings']
      },
      paymentMethods: ['Credit Card *2345'],
      verificationStatus: 'pending'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#10b981';
      case 'inactive': return '#f59e0b';
      case 'suspended': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return '#10b981';
      case 'medium': return '#f59e0b';
      case 'high': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const handleViewDetails = (rider: Rider) => {
    setSelectedRider(rider);
    setShowDetails(true);
  };

  return (
    <div>
      {/* Header Stats */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minWidth(200px, 1fr))', 
        gap: '20px', 
        marginBottom: '24px' 
      }}>
        {[
          { label: 'Total Riders', value: '12,847', change: '+23%', icon: Users, color: '#3b82f6' },
          { label: 'Active This Week', value: '8,432', change: '+18%', icon: TrendingUp, color: '#10b981' },
          { label: 'Avg Rating', value: '4.6', change: '+0.1', icon: Star, color: '#f59e0b' },
          { label: 'Retention Rate', value: '84%', change: '+5%', icon: Heart, color: '#ec4899' }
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
              placeholder="Search riders by name, email, or phone..."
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
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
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

      {/* Riders Table */}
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
            Rider Directory ({riders.length})
          </h3>
        </div>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: '14px' }}>
                  Rider
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: '14px' }}>
                  Status
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: '14px' }}>
                  Ride History
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: '14px' }}>
                  Monthly Spend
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
              {riders.map((rider) => (
                <tr key={rider.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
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
                        {rider.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: '2px' }}>
                          {rider.name}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                          ID: {rider.id}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                          {rider.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: 500,
                      color: 'white',
                      backgroundColor: getStatusColor(rider.status),
                      textTransform: 'capitalize',
                      display: 'inline-block',
                      marginBottom: '4px'
                    }}>
                      {rider.status}
                    </span>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      Last ride: {rider.lastRide}
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                      <Star size={14} color="#f59e0b" fill="#f59e0b" />
                      <span style={{ fontWeight: 600, color: '#1e293b' }}>
                        {rider.rating}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '2px' }}>
                      {rider.totalRides} total rides
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      {rider.behavior.cancelRate}% cancel rate
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '16px', marginBottom: '4px' }}>
                      ${rider.spending.month.toFixed(2)}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      Total: ${rider.spending.total.toFixed(2)}
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                      <Heart size={14} color="#ec4899" />
                      <span style={{ fontWeight: 600, color: '#1e293b' }}>
                        {rider.aiInsights.loyaltyScore}/100
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', marginBottom: '4px' }}>
                      <span style={{
                        padding: '2px 6px',
                        borderRadius: '4px',
                        backgroundColor: rider.aiInsights.riskLevel === 'low' ? '#dcfce7' : 
                                        rider.aiInsights.riskLevel === 'medium' ? '#fef3c7' : '#fee2e2',
                        color: rider.aiInsights.riskLevel === 'low' ? '#166534' : 
                               rider.aiInsights.riskLevel === 'medium' ? '#92400e' : '#dc2626',
                        fontSize: '11px',
                        fontWeight: 500,
                        textTransform: 'uppercase'
                      }}>
                        {rider.aiInsights.riskLevel} risk
                      </span>
                    </div>
                    <div style={{ fontSize: '10px', color: '#64748b' }}>
                      {rider.aiInsights.churnProbability}% churn probability
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button 
                        onClick={() => handleViewDetails(rider)}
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

      {/* Rider Details Modal */}
      {showDetails && selectedRider && (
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
                Rider Profile - {selectedRider.name}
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
                    Contact Information
                  </h3>
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>EMAIL</div>
                    <div>{selectedRider.email}</div>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>PHONE</div>
                    <div>{selectedRider.phone}</div>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>PREFERRED LOCATION</div>
                    <div>{selectedRider.preferredLocation}</div>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>JOIN DATE</div>
                    <div>{selectedRider.joinDate}</div>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>EMERGENCY CONTACT</div>
                    <div>{selectedRider.emergencyContact || 'Not provided'}</div>
                  </div>
                </div>

                {/* Behavior Analytics */}
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>
                    Behavior Analytics
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
                      <div style={{ fontSize: '18px', fontWeight: 700, color: '#1e293b' }}>
                        {selectedRider.behavior.avgRideDistance} mi
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Avg Distance</div>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
                      <div style={{ fontSize: '18px', fontWeight: 700, color: '#1e293b' }}>
                        ${selectedRider.behavior.avgRideValue}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Avg Ride Value</div>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
                      <div style={{ fontSize: '18px', fontWeight: 700, color: '#1e293b' }}>
                        {selectedRider.behavior.tipAverage}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Avg Tip</div>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
                      <div style={{ fontSize: '18px', fontWeight: 700, color: '#1e293b' }}>
                        {selectedRider.behavior.noShowRate}%
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>No-Show Rate</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Insights */}
              <div style={{ marginTop: '24px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TrendingUp size={20} color="#8b5cf6" />
                  AI-Powered Insights & Recommendations
                </h3>
                <div style={{ background: '#faf5ff', padding: '16px', borderRadius: '12px', border: '1px solid #e9d5ff' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: '#7c3aed', marginBottom: '4px' }}>
                        Loyalty Score
                      </div>
                      <div style={{ fontSize: '24px', fontWeight: 700, color: '#1e293b' }}>
                        {selectedRider.aiInsights.loyaltyScore}/100
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: '#7c3aed', marginBottom: '4px' }}>
                        Risk Level
                      </div>
                      <span style={{
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: 500,
                        color: 'white',
                        backgroundColor: getRiskColor(selectedRider.aiInsights.riskLevel),
                        textTransform: 'uppercase'
                      }}>
                        {selectedRider.aiInsights.riskLevel}
                      </span>
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: '#7c3aed', marginBottom: '4px' }}>
                        Churn Risk
                      </div>
                      <div style={{ fontSize: '24px', fontWeight: 700, color: '#1e293b' }}>
                        {selectedRider.aiInsights.churnProbability}%
                      </div>
                    </div>
                  </div>
                  
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b', marginBottom: '8px' }}>
                      Preferred Ride Times:
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {selectedRider.aiInsights.preferredTimes.map((time, index) => (
                        <span key={index} style={{
                          padding: '4px 8px',
                          background: '#e0e7ff',
                          color: '#3730a3',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: 500
                        }}>
                          {time}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b', marginBottom: '8px' }}>
                      Suggested Offers:
                    </div>
                    {selectedRider.aiInsights.suggestedOffers.map((offer, index) => (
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
                        {offer}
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
                  Call Rider
                </button>
                <button className="btn btn-secondary">
                  <MessageSquare size={16} />
                  Send Message
                </button>
                <button style={{
                  padding: '10px 20px',
                  background: '#ec4899',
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
                  <Heart size={16} />
                  Send Offer
                </button>
                {selectedRider.aiInsights.riskLevel === 'high' && (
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
                    Retention Campaign
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RiderManagement;
import React from 'react';

const RiderManagement: React.FC = () => {
  return (
    <div style={{ padding: '20px' }}>
      <h2>Rider Management</h2>
      <p>Manage riders, view their profiles, and handle support requests.</p>
    </div>
  );
};

export default RiderManagement;
