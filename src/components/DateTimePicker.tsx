import React, { useState, useEffect } from 'react';
import { Calendar, Clock, ChevronDown } from 'lucide-react';

interface DateTimePickerProps {
  value?: Date | null;
  onChange: (date: Date | null) => void;
  minDate?: Date;
  maxDate?: Date;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export default function DateTimePicker({
  value,
  onChange,
  minDate,
  maxDate,
  placeholder = "Select date and time",
  disabled = false,
  className = ''
}: DateTimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [viewMode, setViewMode] = useState<'date' | 'time'>('date');

  useEffect(() => {
    if (value) {
      const date = new Date(value);
      setSelectedDate(date.toISOString().split('T')[0]);
      setSelectedTime(date.toTimeString().slice(0, 5));
    } else {
      setSelectedDate('');
      setSelectedTime('');
    }
  }, [value]);

  const generateTimeOptions = () => {
    const times = [];
    const now = new Date();
    const isToday = selectedDate === now.toISOString().split('T')[0];
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        // Skip past times if today
        if (isToday && (hour < currentHour || (hour === currentHour && minute <= currentMinute + 30))) {
          continue;
        }

        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const displayTime = new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });
        times.push({ value: timeString, display: displayTime });
      }
    }
    return times;
  };

  const generateDateOptions = () => {
    const dates = [];
    const today = new Date();
    const min = minDate || today;
    const max = maxDate || new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days from now

    for (let d = new Date(min); d <= max; d.setDate(d.getDate() + 1)) {
      const dateString = d.toISOString().split('T')[0];
      const displayDate = d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      });
      dates.push({ value: dateString, display: displayDate });
    }
    return dates;
  };

  const handleDateChange = (dateValue: string) => {
    setSelectedDate(dateValue);
    if (selectedTime) {
      const dateTime = new Date(`${dateValue}T${selectedTime}`);
      onChange(dateTime);
    }
    setViewMode('time');
  };

  const handleTimeChange = (timeValue: string) => {
    setSelectedTime(timeValue);
    if (selectedDate) {
      const dateTime = new Date(`${selectedDate}T${timeValue}`);
      onChange(dateTime);
      setIsOpen(false);
    }
  };

  const formatDisplayValue = () => {
    if (!value) return placeholder;
    
    const date = new Date(value);
    const dateStr = date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
    const timeStr = date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
    return `${dateStr} at ${timeStr}`;
  };

  const clearSelection = () => {
    setSelectedDate('');
    setSelectedTime('');
    onChange(null);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '100%',
          padding: '12px 16px',
          border: '2px solid #e5e7eb',
          borderRadius: '12px',
          backgroundColor: disabled ? '#f9fafb' : 'white',
          color: value ? '#1f2937' : '#9ca3af',
          fontSize: '16px',
          textAlign: 'left',
          cursor: disabled ? 'not-allowed' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          transition: 'border-color 0.2s',
          boxSizing: 'border-box'
        }}
        onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
        onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={18} />
          <span>{formatDisplayValue()}</span>
        </div>
        <ChevronDown size={18} style={{ 
          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.2s'
        }} />
      </button>

      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          marginTop: '4px',
          backgroundColor: 'white',
          border: '1px solid #e5e7eb',
          borderRadius: '12px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
          zIndex: 1000,
          maxHeight: '300px',
          overflowY: 'auto'
        }}>
          {/* Header */}
          <div style={{
            padding: '16px',
            borderBottom: '1px solid #f3f4f6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setViewMode('date')}
                style={{
                  padding: '8px 12px',
                  border: 'none',
                  borderRadius: '8px',
                  backgroundColor: viewMode === 'date' ? '#3b82f6' : '#f3f4f6',
                  color: viewMode === 'date' ? 'white' : '#6b7280',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                <Calendar size={16} style={{ marginRight: '4px', display: 'inline' }} />
                Date
              </button>
              <button
                onClick={() => setViewMode('time')}
                disabled={!selectedDate}
                style={{
                  padding: '8px 12px',
                  border: 'none',
                  borderRadius: '8px',
                  backgroundColor: viewMode === 'time' ? '#3b82f6' : '#f3f4f6',
                  color: viewMode === 'time' ? 'white' : selectedDate ? '#6b7280' : '#d1d5db',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: selectedDate ? 'pointer' : 'not-allowed'
                }}
              >
                <Clock size={16} style={{ marginRight: '4px', display: 'inline' }} />
                Time
              </button>
            </div>
            
            {value && (
              <button
                onClick={clearSelection}
                style={{
                  padding: '4px 8px',
                  border: 'none',
                  borderRadius: '6px',
                  backgroundColor: '#fef2f2',
                  color: '#dc2626',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Clear
              </button>
            )}
          </div>

          {/* Date Selection */}
          {viewMode === 'date' && (
            <div style={{ padding: '8px' }}>
              {generateDateOptions().map(({ value: dateValue, display }) => (
                <button
                  key={dateValue}
                  onClick={() => handleDateChange(dateValue)}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: 'none',
                    borderRadius: '8px',
                    backgroundColor: selectedDate === dateValue ? '#eff6ff' : 'transparent',
                    color: selectedDate === dateValue ? '#1d4ed8' : '#374151',
                    fontSize: '14px',
                    fontWeight: selectedDate === dateValue ? '600' : '400',
                    cursor: 'pointer',
                    textAlign: 'left',
                    marginBottom: '2px'
                  }}
                  onMouseEnter={(e) => {
                    if (selectedDate !== dateValue) {
                      (e.target as HTMLElement).style.backgroundColor = '#f9fafb';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedDate !== dateValue) {
                      (e.target as HTMLElement).style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  {display}
                </button>
              ))}
            </div>
          )}

          {/* Time Selection */}
          {viewMode === 'time' && selectedDate && (
            <div style={{ padding: '8px' }}>
              <div style={{
                fontSize: '12px',
                color: '#6b7280',
                padding: '8px 16px',
                fontWeight: '600'
              }}>
                Available Times
              </div>
              {generateTimeOptions().map(({ value: timeValue, display }) => (
                <button
                  key={timeValue}
                  onClick={() => handleTimeChange(timeValue)}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: 'none',
                    borderRadius: '8px',
                    backgroundColor: selectedTime === timeValue ? '#eff6ff' : 'transparent',
                    color: selectedTime === timeValue ? '#1d4ed8' : '#374151',
                    fontSize: '14px',
                    fontWeight: selectedTime === timeValue ? '600' : '400',
                    cursor: 'pointer',
                    textAlign: 'left',
                    marginBottom: '2px'
                  }}
                  onMouseEnter={(e) => {
                    if (selectedTime !== timeValue) {
                      (e.target as HTMLElement).style.backgroundColor = '#f9fafb';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedTime !== timeValue) {
                      (e.target as HTMLElement).style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  {display}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}