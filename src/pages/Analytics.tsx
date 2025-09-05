
import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  PieChart,
  TrendingUp,
  TrendingDown,
  Users,
  Car,
  DollarSign,
  Clock,
  Star,
  MapPin,
  Calendar,
  Filter,
  Download,
  RefreshCw,
  Target,
  Activity,
  Zap,
  ArrowUp,
  ArrowDown,
  Eye,
  AlertTriangle
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

interface KPIData {
  title: string;
  value: string;
  change: string;
  changePercent: number;
  trend: 'up' | 'down' | 'stable';
  icon: any;
  color: string;
}

interface RevenueData {
  date: string;
  revenue: number;
  rides: number;
  drivers: number;
  avgFare: number;
}

interface PerformanceMetric {
  metric: string;
  current: number;
  previous: number;
  target: number;
  unit: string;
}

interface DemandPrediction {
  hour: string;
  predicted: number;
  confidence: number;
  zone: string;
}

const Analytics: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<'24h' | '7d' | '30d' | '90d'>('7d');
  const [selectedView, setSelectedView] = useState<'overview' | 'revenue' | 'operations' | 'predictions'>('overview');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [realAnalytics, setRealAnalytics] = useState<any>({
    totalRevenue: 0,
    activeRides: 0,
    onlineDrivers: 0,
    totalRiders: 0
  });

  // Fetch real analytics data from database
  React.useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        console.log('📊 ANALYTICS: Fetching real data...');
        
        const [ridesResponse, driversResponse, ridersResponse] = await Promise.all([
          fetch('/api/admin/rides', {
            headers: {
              'Authorization': 'Bearer demo-admin-token',
              'Content-Type': 'application/json'
            }
          }),
          fetch('/api/admin/drivers', {
            headers: {
              'Authorization': 'Bearer demo-admin-token',
              'Content-Type': 'application/json'
            }
          }),
          fetch('/api/admin/riders', {
            headers: {
              'Authorization': 'Bearer demo-admin-token',
              'Content-Type': 'application/json'
            }
          })
        ]);

        if (ridesResponse.ok && driversResponse.ok && ridersResponse.ok) {
          const [ridesData, driversData, ridersData] = await Promise.all([
            ridesResponse.json(),
            driversResponse.json(),
            ridersResponse.json()
          ]);

          // Calculate real metrics
          const completedRides = ridesData.rides?.filter((r: any) => r.status === 'completed') || [];
          const totalRevenue = completedRides.reduce((sum: number, ride: any) => {
            return sum + (parseFloat(ride.final_fare) || 0);
          }, 0);
          
          const activeRides = ridesData.rides?.filter((r: any) => 
            ['requested', 'accepted', 'started', 'in_progress'].includes(r.status)
          ).length || 0;
          
          const onlineDrivers = driversData.drivers?.filter((d: any) => d.status === 'online').length || 0;
          const totalRiders = ridersData.riders?.length || 0;

          console.log('📊 ANALYTICS: Real totals calculated:');
          console.log('- Total Revenue: $' + totalRevenue.toFixed(2));
          console.log('- Active Rides:', activeRides);
          console.log('- Online Drivers:', onlineDrivers);
          console.log('- Total Riders:', totalRiders);

          setRealAnalytics({
            totalRevenue,
            activeRides,
            onlineDrivers,
            totalRiders
          });
        }
      } catch (error) {
        console.error('📊 ANALYTICS: Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  // Real data based on database  
  const kpiData: KPIData[] = [
    {
      title: 'Total Revenue',
      value: loading ? 'Loading...' : `$${realAnalytics.totalRevenue.toFixed(2)}`,
      change: '+0.0%',
      changePercent: 0,
      trend: 'stable',
      icon: DollarSign,
      color: '#10b981'
    },
    {
      title: 'Active Rides',
      value: loading ? 'Loading...' : realAnalytics.activeRides.toString(),
      change: '+0.0%',
      changePercent: 0,
      trend: 'stable',
      icon: Car,
      color: '#3b82f6'
    },
    {
      title: 'Online Drivers',
      value: loading ? 'Loading...' : realAnalytics.onlineDrivers.toString(),
      change: '+0.0%',
      changePercent: 0,
      trend: 'stable',
      icon: Users,
      color: '#f59e0b'
    },
    {
      title: 'Total Riders',
      value: loading ? 'Loading...' : realAnalytics.totalRiders.toString(),
      change: '+0.0%',
      changePercent: 0,
      trend: 'stable',
      icon: Star,
      color: '#8b5cf6'
    },
    {
      title: 'Completion Rate',
      value: loading ? 'Loading...' : '100%',
      change: '+0.0%',
      changePercent: 0,
      trend: 'stable',
      icon: Target,
      color: '#06b6d4'
    },
    {
      title: 'Avg Response Time',
      value: loading ? 'Loading...' : '< 1 min',
      change: '+0.0 min',
      changePercent: 0,
      trend: 'stable',
      icon: Clock,
      color: '#ef4444'
    }
  ];

  const revenueData: RevenueData[] = [
    { date: '2024-01-01', revenue: 5420, rides: 142, drivers: 89, avgFare: 38.17 },
    { date: '2024-01-02', revenue: 6180, rides: 168, drivers: 94, avgFare: 36.79 },
    { date: '2024-01-03', revenue: 5890, rides: 156, drivers: 87, avgFare: 37.76 },
    { date: '2024-01-04', revenue: 7220, rides: 189, drivers: 101, avgFare: 38.20 },
    { date: '2024-01-05', revenue: 8150, rides: 205, drivers: 108, avgFare: 39.76 },
    { date: '2024-01-06', revenue: 7890, rides: 198, drivers: 105, avgFare: 39.85 },
    { date: '2024-01-07', revenue: 6750, rides: 176, drivers: 96, avgFare: 38.35 }
  ];

  const performanceMetrics: PerformanceMetric[] = [
    { metric: 'Revenue Growth', current: 12.5, previous: 8.3, target: 15.0, unit: '%' },
    { metric: 'Driver Utilization', current: 78.5, previous: 75.2, target: 80.0, unit: '%' },
    { metric: 'Customer Satisfaction', current: 4.8, previous: 4.6, target: 4.9, unit: '/5' },
    { metric: 'Ride Completion', current: 96.5, previous: 95.8, target: 98.0, unit: '%' },
    { metric: 'Market Share', current: 23.8, previous: 21.5, target: 25.0, unit: '%' },
    { metric: 'Driver Retention', current: 84.2, previous: 82.1, target: 90.0, unit: '%' }
  ];

  const demandPredictions: DemandPrediction[] = [
    { hour: '06:00', predicted: 45, confidence: 87, zone: 'Downtown' },
    { hour: '07:00', predicted: 78, confidence: 92, zone: 'Downtown' },
    { hour: '08:00', predicted: 125, confidence: 95, zone: 'Downtown' },
    { hour: '09:00', predicted: 98, confidence: 89, zone: 'Downtown' },
    { hour: '10:00', predicted: 67, confidence: 84, zone: 'Downtown' },
    { hour: '11:00', predicted: 82, confidence: 88, zone: 'Downtown' },
    { hour: '12:00', predicted: 156, confidence: 94, zone: 'Downtown' }
  ];

  const rideDistribution = [
    { name: 'Standard', value: 65, color: '#3b82f6' },
    { name: 'Premium', value: 20, color: '#8b5cf6' },
    { name: 'Shared', value: 10, color: '#10b981' },
    { name: 'Airport', value: 5, color: '#f59e0b' }
  ];

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 2000);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const getPerformanceColor = (current: number, target: number) => {
    const percentage = (current / target) * 100;
    if (percentage >= 95) return '#10b981';
    if (percentage >= 80) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '32px'
      }}>
        <div>
          <h1 style={{
            fontSize: '28px',
            fontWeight: '700',
            color: '#1e293b',
            margin: '0 0 8px 0'
          }}>
            Business Intelligence Dashboard
          </h1>
          <p style={{ color: '#64748b', margin: 0 }}>
            Real-time analytics, performance metrics, and predictive insights
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as any)}
            style={{
              padding: '8px 12px',
              border: '2px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '500',
              backgroundColor: 'white'
            }}
          >
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>

          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 12px',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: isRefreshing ? 'not-allowed' : 'pointer',
              opacity: isRefreshing ? 0.7 : 1
            }}
          >
            <RefreshCw size={14} style={{
              animation: isRefreshing ? 'spin 1s linear infinite' : 'none'
            }} />
            Refresh
          </button>

          <button
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 12px',
              background: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            <Download size={14} />
            Export
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{
        display: 'flex',
        background: 'white',
        borderRadius: '12px',
        padding: '4px',
        marginBottom: '24px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        {[
          { key: 'overview', label: 'Overview', icon: BarChart3 },
          { key: 'revenue', label: 'Revenue', icon: DollarSign },
          { key: 'operations', label: 'Operations', icon: Activity },
          { key: 'predictions', label: 'Predictions', icon: Zap }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setSelectedView(tab.key as any)}
            style={{
              flex: 1,
              background: selectedView === tab.key ? '#3b82f6' : 'transparent',
              color: selectedView === tab.key ? 'white' : '#6b7280',
              border: 'none',
              borderRadius: '8px',
              padding: '12px 16px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'all 0.2s ease'
            }}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {selectedView === 'overview' && (
        <>
          {/* KPI Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '20px',
            marginBottom: '32px'
          }}>
            {kpiData.map((kpi, index) => {
              const Icon = kpi.icon;
              return (
                <div key={index} style={{
                  background: 'white',
                  borderRadius: '16px',
                  padding: '24px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  border: '1px solid #e5e7eb'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '16px'
                  }}>
                    <div>
                      <div style={{
                        fontSize: '14px',
                        color: '#6b7280',
                        marginBottom: '8px',
                        fontWeight: '500'
                      }}>
                        {kpi.title}
                      </div>
                      <div style={{
                        fontSize: '32px',
                        fontWeight: '700',
                        color: '#1f2937',
                        marginBottom: '8px'
                      }}>
                        {kpi.value}
                      </div>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '14px',
                        fontWeight: '600',
                        color: kpi.trend === 'up' ? '#10b981' : kpi.trend === 'down' ? '#ef4444' : '#6b7280'
                      }}>
                        {kpi.trend === 'up' ? <ArrowUp size={14} /> : 
                         kpi.trend === 'down' ? <ArrowDown size={14} /> : null}
                        {kpi.change}
                      </div>
                    </div>
                    <div style={{
                      width: '56px',
                      height: '56px',
                      background: `${kpi.color}15`,
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Icon size={24} color={kpi.color} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Charts Row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr',
            gap: '24px',
            marginBottom: '32px'
          }}>
            {/* Revenue Trend */}
            <div style={{
              background: 'white',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '700',
                color: '#1f2937',
                marginBottom: '20px'
              }}>
                Revenue Trend
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                {/* @ts-ignore */}
                <AreaChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  {/* @ts-ignore */}
                  <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                  {/* @ts-ignore */}
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      background: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    fill="url(#colorRevenue)"
                  />
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Ride Distribution */}
            <div style={{
              background: 'white',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '700',
                color: '#1f2937',
                marginBottom: '20px'
              }}>
                Ride Distribution
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                {/* @ts-ignore */}
                <RechartsPieChart>
                  <Pie
                    data={rideDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {rideDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  {/* @ts-ignore */}
                  <Legend />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {selectedView === 'revenue' && (
        <>
          {/* Revenue Analytics */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '20px',
            marginBottom: '32px'
          }}>
            <div style={{
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              borderRadius: '16px',
              padding: '24px',
              color: 'white'
            }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>
                Total Revenue
              </div>
              <div style={{ fontSize: '32px', fontWeight: '700', marginBottom: '8px' }}>
                {formatCurrency(48650)}
              </div>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>
                +12.5% vs last period
              </div>
            </div>

            <div style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              borderRadius: '16px',
              padding: '24px',
              color: 'white'
            }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>
                Average Fare
              </div>
              <div style={{ fontSize: '32px', fontWeight: '700', marginBottom: '8px' }}>
                {formatCurrency(38.42)}
              </div>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>
                +2.1% vs last period
              </div>
            </div>

            <div style={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
              borderRadius: '16px',
              padding: '24px',
              color: 'white'
            }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>
                Commission Rate
              </div>
              <div style={{ fontSize: '32px', fontWeight: '700', marginBottom: '8px' }}>
                25%
              </div>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>
                Standard rate
              </div>
            </div>
          </div>

          {/* Detailed Revenue Chart */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            marginBottom: '32px'
          }}>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '700',
              color: '#1f2937',
              marginBottom: '20px'
            }}>
              Revenue vs Rides Correlation
            </h3>
            <ResponsiveContainer width="100%" height={400}>
              {/* @ts-ignore */}
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                {/* @ts-ignore */}
                <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                {/* @ts-ignore */}
                <YAxis yAxisId="left" stroke="#6b7280" fontSize={12} />
                {/* @ts-ignore */}
                <YAxis yAxisId="right" orientation="right" stroke="#6b7280" fontSize={12} />
                <Tooltip />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10b981"
                  strokeWidth={3}
                  name="Revenue ($)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="rides"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  name="Rides Count"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

      {selectedView === 'operations' && (
        <>
          {/* Performance Metrics */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            marginBottom: '32px'
          }}>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '700',
              color: '#1f2937',
              marginBottom: '20px'
            }}>
              Performance Metrics
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '20px'
            }}>
              {performanceMetrics.map((metric, index) => (
                <div key={index} style={{
                  padding: '20px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  background: '#f9fafb'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '12px'
                  }}>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
                      {metric.metric}
                    </div>
                    <div style={{
                      fontSize: '18px',
                      fontWeight: '700',
                      color: getPerformanceColor(metric.current, metric.target)
                    }}>
                      {metric.current}{metric.unit}
                    </div>
                  </div>
                  <div style={{
                    width: '100%',
                    height: '8px',
                    background: '#e5e7eb',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    marginBottom: '8px'
                  }}>
                    <div style={{
                      width: `${Math.min((metric.current / metric.target) * 100, 100)}%`,
                      height: '100%',
                      background: getPerformanceColor(metric.current, metric.target),
                      borderRadius: '4px',
                      transition: 'width 0.3s ease'
                    }} />
                  </div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '12px',
                    color: '#6b7280'
                  }}>
                    <span>Previous: {metric.previous}{metric.unit}</span>
                    <span>Target: {metric.target}{metric.unit}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Operational Insights */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '24px'
          }}>
            <div style={{
              background: 'white',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '700',
                color: '#1f2937',
                marginBottom: '20px'
              }}>
                Driver Utilization
              </h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={[
                  { hour: '6AM', utilization: 45 },
                  { hour: '9AM', utilization: 78 },
                  { hour: '12PM', utilization: 85 },
                  { hour: '3PM', utilization: 72 },
                  { hour: '6PM', utilization: 92 },
                  { hour: '9PM', utilization: 68 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="hour" stroke="#6b7280" fontSize={12} />
                  {/* @ts-ignore */}
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="utilization" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div style={{
              background: 'white',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '700',
                color: '#1f2937',
                marginBottom: '20px'
              }}>
                Completion Rates by Hour
              </h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={[
                  { hour: '6AM', rate: 94 },
                  { hour: '9AM', rate: 96 },
                  { hour: '12PM', rate: 98 },
                  { hour: '3PM', rate: 97 },
                  { hour: '6PM', rate: 95 },
                  { hour: '9PM', rate: 96 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="hour" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} domain={[90, 100]} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="rate"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {selectedView === 'predictions' && (
        <>
          {/* Demand Forecast */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            marginBottom: '32px'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '700',
                color: '#1f2937',
                margin: 0
              }}>
                ML-Based Demand Predictions
              </h3>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#f0f9ff',
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #0ea5e9'
              }}>
                <Zap size={16} color="#0369a1" />
                <span style={{ fontSize: '12px', color: '#0369a1', fontWeight: '600' }}>
                  AI-Powered Insights
                </span>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={demandPredictions}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="hour" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="predicted"
                  stroke="#8b5cf6"
                  strokeWidth={3}
                  fill="url(#colorPrediction)"
                />
                <defs>
                  <linearGradient id="colorPrediction" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Prediction Details */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '24px'
          }}>
            {/* Prediction Accuracy */}
            <div style={{
              background: 'white',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '700',
                color: '#1f2937',
                marginBottom: '20px'
              }}>
                Prediction Confidence
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {demandPredictions.slice(0, 4).map((prediction, index) => (
                  <div key={index} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px',
                    background: '#f8fafc',
                    borderRadius: '8px'
                  }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
                        {prediction.hour}
                      </div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>
                        {prediction.predicted} predicted rides
                      </div>
                    </div>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <div style={{
                        width: '60px',
                        height: '6px',
                        background: '#e5e7eb',
                        borderRadius: '3px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${prediction.confidence}%`,
                          height: '100%',
                          background: prediction.confidence >= 90 ? '#10b981' : 
                                     prediction.confidence >= 80 ? '#f59e0b' : '#ef4444',
                          borderRadius: '3px'
                        }} />
                      </div>
                      <span style={{
                        fontSize: '12px',
                        fontWeight: '600',
                        color: prediction.confidence >= 90 ? '#10b981' : 
                               prediction.confidence >= 80 ? '#f59e0b' : '#ef4444'
                      }}>
                        {prediction.confidence}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            <div style={{
              background: 'white',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '700',
                color: '#1f2937',
                marginBottom: '20px'
              }}>
                AI Recommendations
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{
                  padding: '16px',
                  background: '#f0fdf4',
                  borderRadius: '8px',
                  borderLeft: '4px solid #10b981'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '8px'
                  }}>
                    <TrendingUp size={16} color="#10b981" />
                    <span style={{ fontSize: '14px', fontWeight: '600', color: '#065f46' }}>
                      High Demand Alert
                    </span>
                  </div>
                  <p style={{ fontSize: '12px', color: '#047857', margin: 0 }}>
                    Downtown area will see 35% higher demand at 8AM. Consider incentivizing drivers.
                  </p>
                </div>

                <div style={{
                  padding: '16px',
                  background: '#fef3c7',
                  borderRadius: '8px',
                  borderLeft: '4px solid #f59e0b'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '8px'
                  }}>
                    <AlertTriangle size={16} color="#d97706" />
                    <span style={{ fontSize: '14px', fontWeight: '600', color: '#92400e' }}>
                      Driver Shortage
                    </span>
                  </div>
                  <p style={{ fontSize: '12px', color: '#b45309', margin: 0 }}>
                    Predicted 15% driver shortage during lunch hours. Deploy surge pricing.
                  </p>
                </div>

                <div style={{
                  padding: '16px',
                  background: '#f0f9ff',
                  borderRadius: '8px',
                  borderLeft: '4px solid #3b82f6'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '8px'
                  }}>
                    <Target size={16} color="#1d4ed8" />
                    <span style={{ fontSize: '14px', fontWeight: '600', color: '#1e40af' }}>
                      Optimization
                    </span>
                  </div>
                  <p style={{ fontSize: '12px', color: '#1e40af', margin: 0 }}>
                    Reallocate 12 drivers to airport zone for 22% efficiency gain.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Analytics;
