import React from 'react';
import { Calendar, Clock, MapPin, CreditCard, CheckCircle, Edit, X } from 'lucide-react';

interface ScheduleConfirmationProps {
  rideData: {
    rideId: string;
    scheduledTime: Date;
    vehicleType: string;
    vehicleIcon: string;
    estimatedFare: number;
    pickupAddress: string;
    destinationAddress: string;
    paymentMethod: string;
  };
  onConfirm: () => void;
  onEdit: () => void;
  onCancel: () => void;
  isProcessing?: boolean;
}

export default function ScheduleConfirmation({
  rideData,
  onConfirm,
  onEdit,
  onCancel,
  isProcessing = false
}: ScheduleConfirmationProps) {
  const formatScheduledTime = () => {
    const { scheduledTime } = rideData;
    const now = new Date();
    const timeDiff = scheduledTime.getTime() - now.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

    let dateStr = '';
    if (daysDiff === 1) {
      dateStr = 'Tomorrow';
    } else if (daysDiff === 0) {
      dateStr = 'Today';
    } else if (daysDiff < 7) {
      dateStr = scheduledTime.toLocaleDateString('en-US', { weekday: 'long' });
    } else {
      dateStr = scheduledTime.toLocaleDateString('en-US', { 
        month: 'long', 
        day: 'numeric',
        year: scheduledTime.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    }

    const timeStr = scheduledTime.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });

    return { dateStr, timeStr };
  };

  const { dateStr, timeStr } = formatScheduledTime();

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '20px',
        padding: '32px',
        maxWidth: '500px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
        position: 'relative'
      }}>
        {/* Close Button */}
        <button
          onClick={onCancel}
          disabled={isProcessing}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'none',
            border: 'none',
            cursor: isProcessing ? 'not-allowed' : 'pointer',
            padding: '8px',
            borderRadius: '50%',
            color: '#6b7280'
          }}
        >
          <X size={20} />
        </button>

        {/* Success Icon */}
        <div style={{
          textAlign: 'center',
          marginBottom: '24px'
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            backgroundColor: '#ecfdf5',
            margin: '0 auto 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <CheckCircle size={40} style={{ color: '#10b981' }} />
          </div>
          <h2 style={{
            margin: 0,
            fontSize: '24px',
            fontWeight: '700',
            color: '#1f2937',
            marginBottom: '8px'
          }}>
            Ride Scheduled!
          </h2>
          <p style={{
            margin: 0,
            fontSize: '16px',
            color: '#6b7280'
          }}>
            Your ride has been confirmed for {dateStr} at {timeStr}
          </p>
        </div>

        {/* Ride Details Card */}
        <div style={{
          backgroundColor: '#f8fafc',
          borderRadius: '16px',
          padding: '20px',
          marginBottom: '24px'
        }}>
          {/* Vehicle & Fare */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '32px' }}>{rideData.vehicleIcon}</span>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#1f2937' }}>
                  {rideData.vehicleType}
                </h3>
                <p style={{ margin: 0, fontSize: '14px', color: '#6b7280' }}>
                  Ride ID: {rideData.rideId.slice(0, 8).toUpperCase()}
                </p>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#1f2937' }}>
                ${rideData.estimatedFare.toFixed(2)}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>
                Estimated fare
              </div>
            </div>
          </div>

          {/* Trip Route */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
              marginBottom: '12px'
            }}>
              <MapPin size={16} style={{ color: '#10b981', marginTop: '4px' }} />
              <div>
                <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '2px' }}>FROM</div>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937' }}>
                  {rideData.pickupAddress}
                </div>
              </div>
            </div>

            <div style={{
              borderLeft: '2px dashed #d1d5db',
              height: '20px',
              marginLeft: '8px',
              marginBottom: '12px'
            }} />

            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px'
            }}>
              <MapPin size={16} style={{ color: '#ef4444', marginTop: '4px' }} />
              <div>
                <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '2px' }}>TO</div>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937' }}>
                  {rideData.destinationAddress}
                </div>
              </div>
            </div>
          </div>

          {/* Schedule Time */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '16px',
            backgroundColor: 'white',
            borderRadius: '12px',
            marginBottom: '16px'
          }}>
            <Calendar size={20} style={{ color: '#3b82f6' }} />
            <div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>SCHEDULED FOR</div>
              <div style={{ fontSize: '16px', fontWeight: '700', color: '#1f2937' }}>
                {dateStr} at {timeStr}
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <CreditCard size={16} style={{ color: '#6b7280' }} />
            <div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>PAYMENT METHOD</div>
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
                {rideData.paymentMethod}
              </div>
            </div>
          </div>
        </div>

        {/* Important Notes */}
        <div style={{
          backgroundColor: '#fef3c7',
          borderRadius: '12px',
          padding: '16px',
          marginBottom: '24px'
        }}>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#92400e', marginBottom: '8px' }}>
            📋 Important Notes:
          </div>
          <ul style={{
            margin: 0,
            paddingLeft: '20px',
            fontSize: '14px',
            color: '#92400e',
            lineHeight: '1.5'
          }}>
            <li>Your driver will be assigned 15 minutes before pickup time</li>
            <li>You'll receive notifications about your ride status</li>
            <li>You can modify or cancel this ride up to 1 hour before pickup</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          gap: '12px'
        }}>
          <button
            onClick={onEdit}
            disabled={isProcessing}
            style={{
              flex: 1,
              padding: '16px',
              border: '2px solid #e5e7eb',
              borderRadius: '12px',
              backgroundColor: 'white',
              color: '#374151',
              fontSize: '16px',
              fontWeight: '600',
              cursor: isProcessing ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              opacity: isProcessing ? 0.6 : 1
            }}
          >
            <Edit size={18} />
            Modify Ride
          </button>

          <button
            onClick={onConfirm}
            disabled={isProcessing}
            style={{
              flex: 1,
              padding: '16px',
              border: 'none',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: 'white',
              fontSize: '16px',
              fontWeight: '700',
              cursor: isProcessing ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              opacity: isProcessing ? 0.6 : 1
            }}
          >
            {isProcessing ? (
              'Processing...'
            ) : (
              <>
                <CheckCircle size={18} />
                Confirm Booking
              </>
            )}
          </button>
        </div>

        {/* Contact Support */}
        <div style={{
          textAlign: 'center',
          marginTop: '20px',
          paddingTop: '20px',
          borderTop: '1px solid #f3f4f6'
        }}>
          <p style={{
            margin: 0,
            fontSize: '14px',
            color: '#6b7280'
          }}>
            Need help? <button style={{
              background: 'none',
              border: 'none',
              color: '#3b82f6',
              fontWeight: '600',
              cursor: 'pointer',
              textDecoration: 'underline'
            }}>
              Contact Support
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}