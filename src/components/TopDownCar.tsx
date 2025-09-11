
import React from 'react';

interface TopDownCarProps {
  color?: string;
  type?: 'sedan' | 'suv' | 'compact' | 'luxury';
  size?: number;
  rotation?: number;
  showIndicators?: boolean;
  isDriver?: boolean;
}

const TopDownCar: React.FC<TopDownCarProps> = ({
  color = '#3b82f6',
  type = 'sedan',
  size = 40,
  rotation = 0,
  showIndicators = false,
  isDriver = false
}) => {
  const getCarDimensions = () => {
    // Car now points RIGHT (east) by default for proper map orientation
    switch (type) {
      case 'compact':
        return { width: size * 1.4, height: size * 0.8 };
      case 'suv':
        return { width: size * 1.6, height: size * 1.1 };
      case 'luxury':
        return { width: size * 1.8, height: size * 0.9 };
      default: // sedan
        return { width: size * 1.5, height: size };
    }
  };

  const { width, height } = getCarDimensions();

  return (
    <div
      style={{
        width: `${width}px`,
        height: `${height}px`,
        transform: `rotate(${rotation}deg)`,
        position: 'relative',
        display: 'inline-block'
      }}
    >
      {/* Car Body */}
      <div
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: color,
          borderRadius: '15% 15% 15% 15%',
          position: 'relative',
          border: '2px solid rgba(0,0,0,0.2)',
          boxShadow: 'inset 0 0 10px rgba(0,0,0,0.1)'
        }}
      >
        {/* Windshield (now at front/right) */}
        <div
          style={{
            position: 'absolute',
            top: '15%',
            right: '20%',
            width: '25%',
            height: '70%',
            backgroundColor: 'rgba(135, 206, 235, 0.6)',
            borderRadius: '8px',
            border: '1px solid rgba(0,0,0,0.3)'
          }}
        />

        {/* Rear Window (now at back/left) */}
        <div
          style={{
            position: 'absolute',
            top: '15%',
            left: '20%',
            width: '20%',
            height: '70%',
            backgroundColor: 'rgba(135, 206, 235, 0.6)',
            borderRadius: '6px',
            border: '1px solid rgba(0,0,0,0.3)'
          }}
        />

        {/* Side Windows */}
        <div
          style={{
            position: 'absolute',
            top: '10%',
            left: '35%',
            width: '30%',
            height: '80%',
            backgroundColor: 'rgba(135, 206, 235, 0.4)',
            borderRadius: '4px'
          }}
        />

        {/* Headlights (now at front/right) */}
        <div
          style={{
            position: 'absolute',
            top: '20%',
            right: '5%',
            width: '8%',
            height: '15%',
            backgroundColor: '#fff',
            borderRadius: '50%',
            border: '1px solid #ccc'
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '20%',
            right: '5%',
            width: '8%',
            height: '15%',
            backgroundColor: '#fff',
            borderRadius: '50%',
            border: '1px solid #ccc'
          }}
        />

        {/* Taillights (now at back/left) */}
        <div
          style={{
            position: 'absolute',
            top: '20%',
            left: '5%',
            width: '8%',
            height: '15%',
            backgroundColor: '#ff4444',
            borderRadius: '50%',
            border: '1px solid #cc0000'
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '20%',
            left: '5%',
            width: '8%',
            height: '15%',
            backgroundColor: '#ff4444',
            borderRadius: '50%',
            border: '1px solid #cc0000'
          }}
        />

        {/* Door Lines (now vertical) */}
        <div
          style={{
            position: 'absolute',
            top: '0',
            left: '25%',
            width: '1px',
            height: '100%',
            backgroundColor: 'rgba(0,0,0,0.2)'
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '0',
            right: '25%',
            width: '1px',
            height: '100%',
            backgroundColor: 'rgba(0,0,0,0.2)'
          }}
        />

        {/* Turn Indicators (if enabled) */}
        {showIndicators && (
          <>
            <div
              style={{
                position: 'absolute',
                top: '8%',
                right: '12%',
                width: '6%',
                height: '8%',
                backgroundColor: '#ffa500',
                borderRadius: '50%',
                animation: 'blink 1s infinite'
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: '8%',
                right: '12%',
                width: '6%',
                height: '8%',
                backgroundColor: '#ffa500',
                borderRadius: '50%',
                animation: 'blink 1s infinite'
              }}
            />
          </>
        )}

        {/* Direction Indicator for Driver (now points right) */}
        {isDriver && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              right: '2%',
              transform: 'translateY(-50%)',
              width: '0',
              height: '0',
              borderTop: '6px solid transparent',
              borderBottom: '6px solid transparent',
              borderLeft: '12px solid #10b981',
              filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))'
            }}
          />
        )}
      </div>

      <style>
        {`
          @keyframes blink {
            0%, 50% { opacity: 1; }
            51%, 100% { opacity: 0.3; }
          }
        `}
      </style>
    </div>
  );
};

export default TopDownCar;
