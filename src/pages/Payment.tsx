
import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Smartphone, 
  Wallet, 
  Plus, 
  Check, 
  Star,
  Receipt,
  Download,
  ArrowLeft,
  DollarSign,
  Clock,
  MapPin,
  Car
} from 'lucide-react';

interface PaymentMethod {
  id: string;
  type: 'card' | 'digital' | 'cash';
  name: string;
  details: string;
  isDefault: boolean;
  icon: string;
  lastFour?: string;
  expiryDate?: string;
}

interface TripReceipt {
  id: string;
  date: Date;
  driverName: string;
  driverRating: number;
  vehicleInfo: string;
  pickup: string;
  destination: string;
  distance: string;
  duration: string;
  baseFare: number;
  distanceFare: number;
  timeFare: number;
  surgePricing: number;
  tip: number;
  total: number;
  paymentMethod: string;
}

const Payment: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'methods' | 'receipts' | 'add-method'>('methods');
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    {
      id: '1',
      type: 'card',
      name: 'Visa ending in 4242',
      details: 'Expires 12/25',
      isDefault: true,
      icon: '💳',
      lastFour: '4242',
      expiryDate: '12/25'
    },
    {
      id: '2',
      type: 'digital',
      name: 'Apple Pay',
      details: 'Touch ID or Face ID',
      isDefault: false,
      icon: '📱'
    },
    {
      id: '3',
      type: 'digital',
      name: 'Google Pay',
      details: 'Quick and secure',
      isDefault: false,
      icon: '🟢'
    },
    {
      id: '4',
      type: 'cash',
      name: 'Cash',
      details: 'Pay driver directly',
      isDefault: false,
      icon: '💵'
    }
  ]);

  const [tripReceipts, setTripReceipts] = useState<TripReceipt[]>([
    {
      id: 'trip_001',
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      driverName: 'Alex Rodriguez',
      driverRating: 4.9,
      vehicleInfo: 'Toyota Camry - Blue',
      pickup: 'Main St & 5th Ave',
      destination: 'Downtown Business Center',
      distance: '8.2 mi',
      duration: '24 min',
      baseFare: 3.50,
      distanceFare: 12.30,
      timeFare: 5.20,
      surgePricing: 2.00,
      tip: 3.00,
      total: 26.00,
      paymentMethod: 'Visa ****4242'
    },
    {
      id: 'trip_002',
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      driverName: 'Sarah Mitchell',
      driverRating: 4.8,
      vehicleInfo: 'Honda Accord - Silver',
      pickup: 'Airport Terminal 2',
      destination: '123 Oak Street',
      distance: '15.4 mi',
      duration: '32 min',
      baseFare: 3.50,
      distanceFare: 18.50,
      timeFare: 8.00,
      surgePricing: 0,
      tip: 4.50,
      total: 34.50,
      paymentMethod: 'Apple Pay'
    }
  ]);

  const [newCardData, setNewCardData] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: '',
    billingAddress: ''
  });

  const [fareEstimate, setFareEstimate] = useState({
    baseFare: 3.50,
    distanceFare: 0,
    timeFare: 0,
    surgePricing: 0,
    total: 3.50
  });

  const setDefaultPayment = (id: string) => {
    setPaymentMethods(methods =>
      methods.map(method => ({
        ...method,
        isDefault: method.id === id
      }))
    );
  };

  const removePaymentMethod = (id: string) => {
    if (confirm('Are you sure you want to remove this payment method?')) {
      setPaymentMethods(methods => methods.filter(method => method.id !== id));
    }
  };

  const addPaymentMethod = () => {
    if (!newCardData.number || !newCardData.expiry || !newCardData.cvv || !newCardData.name) {
      alert('Please fill in all required fields');
      return;
    }

    const newMethod: PaymentMethod = {
      id: Date.now().toString(),
      type: 'card',
      name: `Card ending in ${newCardData.number.slice(-4)}`,
      details: `Expires ${newCardData.expiry}`,
      isDefault: paymentMethods.length === 0,
      icon: '💳',
      lastFour: newCardData.number.slice(-4),
      expiryDate: newCardData.expiry
    };

    setPaymentMethods([...paymentMethods, newMethod]);
    setNewCardData({ number: '', expiry: '', cvv: '', name: '', billingAddress: '' });
    setActiveTab('methods');
  };

  const downloadReceipt = (receipt: TripReceipt) => {
    // In a real app, this would generate and download a PDF
    alert(`Receipt for trip ${receipt.id} would be downloaded`);
  };

  const renderPaymentMethods = () => (
    <div style={{ padding: '20px' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px'
      }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>
          Payment Methods
        </h2>
        <button
          onClick={() => setActiveTab('add-method')}
          style={{
            background: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 12px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '14px',
            fontWeight: '600'
          }}
        >
          <Plus size={16} />
          Add Method
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {paymentMethods.map((method) => (
          <div
            key={method.id}
            style={{
              background: 'white',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              border: method.isDefault ? '2px solid #3b82f6' : '1px solid #e2e8f0'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ fontSize: '32px' }}>{method.icon}</div>
              
              <div style={{ flex: 1 }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '4px'
                }}>
                  <span style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>
                    {method.name}
                  </span>
                  {method.isDefault && (
                    <span style={{
                      background: '#3b82f6',
                      color: 'white',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '500'
                    }}>
                      Default
                    </span>
                  )}
                </div>
                <span style={{ fontSize: '14px', color: '#64748b' }}>
                  {method.details}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {!method.isDefault && (
                  <button
                    onClick={() => setDefaultPayment(method.id)}
                    style={{
                      background: '#f1f5f9',
                      color: '#3b82f6',
                      border: '1px solid #3b82f6',
                      borderRadius: '6px',
                      padding: '6px 12px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: '500'
                    }}
                  >
                    Set Default
                  </button>
                )}
                
                {method.type !== 'cash' && (
                  <button
                    onClick={() => removePaymentMethod(method.id)}
                    style={{
                      background: '#fef2f2',
                      color: '#ef4444',
                      border: '1px solid #ef4444',
                      borderRadius: '6px',
                      padding: '6px 12px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: '500'
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Fare Estimation Preview */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        marginTop: '24px'
      }}>
        <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '16px' }}>
          Fare Breakdown Preview
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#64748b' }}>Base fare</span>
            <span>${fareEstimate.baseFare.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#64748b' }}>Distance</span>
            <span>${fareEstimate.distanceFare.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#64748b' }}>Time</span>
            <span>${fareEstimate.timeFare.toFixed(2)}</span>
          </div>
          {fareEstimate.surgePricing > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#f59e0b' }}>Surge pricing</span>
              <span style={{ color: '#f59e0b' }}>+${fareEstimate.surgePricing.toFixed(2)}</span>
            </div>
          )}
          <div style={{
            borderTop: '1px solid #e2e8f0',
            paddingTop: '8px',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '18px',
            fontWeight: '600'
          }}>
            <span>Total</span>
            <span>${fareEstimate.total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAddMethod = () => (
    <div style={{ padding: '20px' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '24px'
      }}>
        <button
          onClick={() => setActiveTab('methods')}
          style={{
            background: 'none',
            border: 'none',
            color: '#3b82f6',
            cursor: 'pointer',
            padding: '8px'
          }}
        >
          <ArrowLeft size={20} />
        </button>
        <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>
          Add Payment Method
        </h2>
      </div>

      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '6px'
            }}>
              Card Number *
            </label>
            <input
              type="text"
              placeholder="1234 5678 9012 3456"
              value={newCardData.number}
              onChange={(e) => setNewCardData({...newCardData, number: e.target.value})}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '16px'
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ flex: 1 }}>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '6px'
              }}>
                Expiry Date *
              </label>
              <input
                type="text"
                placeholder="MM/YY"
                value={newCardData.expiry}
                onChange={(e) => setNewCardData({...newCardData, expiry: e.target.value})}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '6px'
              }}>
                CVV *
              </label>
              <input
                type="text"
                placeholder="123"
                value={newCardData.cvv}
                onChange={(e) => setNewCardData({...newCardData, cvv: e.target.value})}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
            </div>
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '6px'
            }}>
              Cardholder Name *
            </label>
            <input
              type="text"
              placeholder="John Doe"
              value={newCardData.name}
              onChange={(e) => setNewCardData({...newCardData, name: e.target.value})}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '16px'
              }}
            />
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '6px'
            }}>
              Billing Address
            </label>
            <input
              type="text"
              placeholder="123 Main St, City, State 12345"
              value={newCardData.billingAddress}
              onChange={(e) => setNewCardData({...newCardData, billingAddress: e.target.value})}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '16px'
              }}
            />
          </div>

          <button
            onClick={addPaymentMethod}
            style={{
              width: '100%',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '16px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              marginTop: '8px'
            }}
          >
            Add Payment Method
          </button>
        </div>
      </div>
    </div>
  );

  const renderReceipts = () => (
    <div style={{ padding: '20px' }}>
      <h2 style={{
        fontSize: '24px',
        fontWeight: '700',
        color: '#1e293b',
        marginBottom: '24px'
      }}>
        Trip Receipts
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {tripReceipts.map((receipt) => (
          <div
            key={receipt.id}
            style={{
              background: 'white',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px'
            }}>
              <div>
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: '600',
                  color: '#1e293b',
                  marginBottom: '4px'
                }}>
                  ${receipt.total.toFixed(2)}
                </h3>
                <p style={{ fontSize: '14px', color: '#64748b', margin: 0 }}>
                  {receipt.date.toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() => downloadReceipt(receipt)}
                style={{
                  background: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '14px'
                }}
              >
                <Download size={16} />
                Download
              </button>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '8px'
              }}>
                <Car size={16} color="#64748b" />
                <span style={{ fontSize: '14px', fontWeight: '500' }}>
                  {receipt.driverName}
                </span>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <Star size={14} color="#f59e0b" fill="#f59e0b" />
                  <span style={{ fontSize: '14px', color: '#64748b' }}>
                    {receipt.driverRating}
                  </span>
                </div>
              </div>
              <p style={{ fontSize: '14px', color: '#64748b', margin: 0 }}>
                {receipt.vehicleInfo}
              </p>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '4px'
              }}>
                <MapPin size={14} color="#10b981" />
                <span style={{ fontSize: '14px', color: '#64748b' }}>From:</span>
                <span style={{ fontSize: '14px' }}>{receipt.pickup}</span>
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <MapPin size={14} color="#ef4444" />
                <span style={{ fontSize: '14px', color: '#64748b' }}>To:</span>
                <span style={{ fontSize: '14px' }}>{receipt.destination}</span>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <MapPin size={14} color="#64748b" />
                  <span style={{ fontSize: '14px', color: '#64748b' }}>
                    {receipt.distance}
                  </span>
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <Clock size={14} color="#64748b" />
                  <span style={{ fontSize: '14px', color: '#64748b' }}>
                    {receipt.duration}
                  </span>
                </div>
              </div>
            </div>

            <div style={{
              borderTop: '1px solid #e2e8f0',
              paddingTop: '16px'
            }}>
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                fontSize: '14px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Base fare</span>
                  <span>${receipt.baseFare.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Distance</span>
                  <span>${receipt.distanceFare.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Time</span>
                  <span>${receipt.timeFare.toFixed(2)}</span>
                </div>
                {receipt.surgePricing > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#f59e0b' }}>Surge pricing</span>
                    <span style={{ color: '#f59e0b' }}>+${receipt.surgePricing.toFixed(2)}</span>
                  </div>
                )}
                {receipt.tip > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#10b981' }}>Tip</span>
                    <span style={{ color: '#10b981' }}>+${receipt.tip.toFixed(2)}</span>
                  </div>
                )}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '16px',
                  fontWeight: '600',
                  paddingTop: '8px',
                  borderTop: '1px solid #e2e8f0'
                }}>
                  <span>Total</span>
                  <span>${receipt.total.toFixed(2)}</span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  color: '#64748b',
                  marginTop: '4px'
                }}>
                  <span>Paid with</span>
                  <span>{receipt.paymentMethod}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', background: '#f8fafc', minHeight: '100vh' }}>
      {/* Tab Navigation */}
      <div style={{
        background: 'white',
        borderBottom: '1px solid #e2e8f0',
        padding: '0 20px'
      }}>
        <div style={{ display: 'flex', gap: '32px' }}>
          {[
            { key: 'methods', label: 'Payment Methods', icon: CreditCard },
            { key: 'receipts', label: 'Receipts', icon: Receipt }
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as any)}
              style={{
                background: 'none',
                border: 'none',
                padding: '16px 0',
                cursor: 'pointer',
                borderBottom: activeTab === key ? '2px solid #3b82f6' : '2px solid transparent',
                color: activeTab === key ? '#3b82f6' : '#64748b',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '16px',
                fontWeight: '500',
                transition: 'all 0.2s ease'
              }}
            >
              <Icon size={20} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'methods' && renderPaymentMethods()}
      {activeTab === 'add-method' && renderAddMethod()}
      {activeTab === 'receipts' && renderReceipts()}
    </div>
  );
};

export default Payment;
