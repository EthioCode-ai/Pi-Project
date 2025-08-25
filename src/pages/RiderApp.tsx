
import React, { useState, useEffect, useRef } from 'react';

declare global {
  interface Window {
    google: any;
  }
}

export default function RiderApp() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [currentLocation, setCurrentLocation] = useState<any>(null);
  const [currentStep, setCurrentStep] = useState('location');
  const [destinationInput, setDestinationInput] = useState('');
  const [directionsService, setDirectionsService] = useState<any>(null);
  const [directionsRenderer, setDirectionsRenderer] = useState<any>(null);
  const [currentRide, setCurrentRide] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedRideType, setSelectedRideType] = useState('economy');
  const [rideHistory, setRideHistory] = useState<any[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const [weatherData, setWeatherData] = useState({ temp: 72, condition: 'Sunny' });

  useEffect(() => {
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
      .rider-app-container {
        max-width: 375px;
        margin: 0 auto;
        background: white;
        min-height: 100vh;
        position: relative;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        box-shadow: 0 0 20px rgba(0,0,0,0.1);
        overflow: hidden;
      }
      
      .rider-header {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 20px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        position: relative;
        z-index: 100;
        box-shadow: 0 2px 20px rgba(0,0,0,0.1);
      }
      
      .location-bar {
        display: flex;
        align-items: center;
        gap: 12px;
        flex: 1;
      }
      
      .location-icon {
        font-size: 20px;
        animation: pulse 2s infinite;
      }
      
      .location-text {
        flex: 1;
      }
      
      .current-location {
        font-size: 16px;
        font-weight: 600;
        color: white;
      }
      
      .location-subtext {
        font-size: 12px;
        color: rgba(255,255,255,0.8);
      }
      
      .header-actions {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      
      .notification-btn {
        position: relative;
        background: rgba(255,255,255,0.2);
        border: none;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        cursor: pointer;
        backdrop-filter: blur(10px);
      }
      
      .notification-badge {
        position: absolute;
        top: -4px;
        right: -4px;
        background: #ef4444;
        color: white;
        border-radius: 50%;
        width: 18px;
        height: 18px;
        font-size: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 600;
      }
      
      .profile-btn {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: rgba(255,255,255,0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        cursor: pointer;
        backdrop-filter: blur(10px);
      }
      
      .rider-map-container {
        height: 300px;
        margin: 16px;
        border-radius: 12px;
        background: #e0f2fe;
        position: relative;
        overflow: hidden;
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      }
      
      .map-overlay {
        position: absolute;
        top: 16px;
        right: 16px;
        z-index: 10;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      
      .current-location-btn {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: white;
        border: none;
        box-shadow: 0 2px 12px rgba(0,0,0,0.15);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        cursor: pointer;
        transition: transform 0.2s ease;
      }
      
      .current-location-btn:hover {
        transform: scale(1.1);
      }
      
      .weather-widget {
        position: absolute;
        top: 16px;
        left: 16px;
        background: rgba(255,255,255,0.9);
        backdrop-filter: blur(10px);
        border-radius: 12px;
        padding: 12px;
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        box-shadow: 0 2px 12px rgba(0,0,0,0.1);
        z-index: 10;
      }
      
      .weather-icon {
        font-size: 18px;
      }
      
      .weather-temp {
        font-weight: 600;
        color: #1f2937;
      }
      
      .weather-desc {
        color: #64748b;
        font-size: 12px;
      }
      
      .ride-timer {
        background: rgba(16, 185, 129, 0.9);
        color: white;
        border-radius: 12px;
        padding: 8px 12px;
        text-align: center;
        backdrop-filter: blur(10px);
      }
      
      .timer-text {
        font-size: 10px;
        opacity: 0.8;
      }
      
      .timer-value {
        font-size: 14px;
        font-weight: 600;
      }
      
      .bottom-panel {
        background: white;
        border-radius: 20px 20px 0 0;
        margin-top: auto;
        box-shadow: 0 -4px 20px rgba(0,0,0,0.1);
        max-height: 60vh;
        overflow-y: auto;
      }
      
      .location-setup {
        padding: 20px;
      }
      
      .panel-header h2 {
        font-size: 24px;
        font-weight: 700;
        margin-bottom: 16px;
        color: #1f2937;
      }
      
      .search-suggestions {
        display: flex;
        gap: 8px;
        margin-bottom: 20px;
        flex-wrap: wrap;
      }
      
      .suggestion-chip {
        background: #f1f5f9;
        border: 1px solid #e2e8f0;
        border-radius: 20px;
        padding: 8px 12px;
        font-size: 12px;
        cursor: pointer;
        transition: all 0.2s ease;
        white-space: nowrap;
      }
      
      .suggestion-chip:hover {
        background: #3b82f6;
        color: white;
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
      }
      
      .search-container {
        display: flex;
        gap: 12px;
        margin-bottom: 24px;
        align-items: center;
      }
      
      .search-input-wrapper {
        flex: 1;
        position: relative;
      }
      
      .destination-input {
        width: 100%;
        padding: 16px 20px;
        border: 2px solid #e2e8f0;
        border-radius: 25px;
        font-size: 16px;
        outline: none;
        transition: all 0.3s ease;
        background: #f8fafc;
      }
      
      .destination-input:focus {
        border-color: #3b82f6;
        background: white;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
      }
      
      .search-btn {
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        border: none;
        border-radius: 50%;
        width: 50px;
        height: 50px;
        cursor: pointer;
        fontSize: 18px;
        transition: transform 0.2s ease;
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
      }
      
      .search-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
      }
      
      .voice-search-btn {
        background: #f59e0b;
        color: white;
        border: none;
        border-radius: 50%;
        width: 50px;
        height: 50px;
        cursor: pointer;
        fontSize: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.2s ease;
        box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
      }
      
      .voice-search-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 16px rgba(245, 158, 11, 0.4);
      }
      
      .recent-destinations h4 {
        font-size: 16px;
        font-weight: 600;
        margin-bottom: 12px;
        color: #374151;
      }
      
      .destination-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      
      .destination-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        cursor: pointer;
        transition: all 0.2s ease;
      }
      
      .destination-item:hover {
        background: white;
        border-color: #3b82f6;
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      }
      
      .destination-icon {
        font-size: 18px;
        width: 40px;
        height: 40px;
        background: white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      }
      
      .destination-info {
        flex: 1;
      }
      
      .destination-name {
        font-weight: 600;
        color: #1f2937;
        font-size: 14px;
      }
      
      .destination-address {
        color: #64748b;
        font-size: 12px;
        margin-top: 2px;
      }
      
      .destination-distance {
        font-size: 12px;
        color: #10b981;
        font-weight: 600;
      }
      
      .booking-panel {
        padding: 20px;
      }
      
      .route-summary {
        background: linear-gradient(135deg, #f8fafc, #f1f5f9);
        border: 1px solid #e2e8f0;
        border-radius: 16px;
        padding: 20px;
        margin-bottom: 24px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.05);
      }
      
      .route-info-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      
      .route-time {
        text-align: center;
      }
      
      .time-value {
        font-size: 32px;
        font-weight: 700;
        color: #1e293b;
        line-height: 1;
      }
      
      .time-unit {
        font-size: 14px;
        color: #64748b;
      }
      
      .route-details {
        text-align: center;
        flex: 1;
        margin: 0 20px;
      }
      
      .distance {
        font-size: 16px;
        font-weight: 600;
        color: #1e293b;
        margin-bottom: 4px;
      }
      
      .traffic-status {
        font-size: 12px;
        color: #10b981;
        background: rgba(16, 185, 129, 0.1);
        padding: 4px 8px;
        border-radius: 12px;
        display: inline-block;
      }
      
      .route-price {
        text-align: center;
      }
      
      .price-value {
        font-size: 32px;
        font-weight: 700;
        color: #667eea;
        line-height: 1;
      }
      
      .ride-options-container h3 {
        font-size: 18px;
        font-weight: 600;
        margin-bottom: 16px;
        color: #1f2937;
      }
      
      .ride-options {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin-bottom: 24px;
      }
      
      .ride-option {
        background: white;
        border: 2px solid #e2e8f0;
        border-radius: 16px;
        padding: 16px;
        cursor: pointer;
        transition: all 0.3s ease;
        position: relative;
        overflow: hidden;
      }
      
      .ride-option:hover {
        border-color: #3b82f6;
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(0,0,0,0.1);
      }
      
      .ride-option.selected {
        border-color: #3b82f6;
        background: linear-gradient(135deg, #f0f8ff, #e6f3ff);
        box-shadow: 0 8px 25px rgba(59, 130, 246, 0.2);
      }
      
      .ride-option.selected::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: linear-gradient(135deg, #667eea, #764ba2);
      }
      
      .option-content {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      
      .option-icon {
        font-size: 24px;
        width: 50px;
        height: 50px;
        background: linear-gradient(135deg, #f8fafc, #f1f5f9);
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      }
      
      .option-info {
        flex: 1;
      }
      
      .option-name {
        font-size: 16px;
        font-weight: 600;
        color: #1f2937;
        margin-bottom: 4px;
      }
      
      .option-features {
        font-size: 12px;
        color: #64748b;
        margin-bottom: 6px;
      }
      
      .option-time {
        font-size: 12px;
        color: #10b981;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 4px;
      }
      
      .eta-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #10b981;
        animation: pulse 2s infinite;
      }
      
      .option-pricing {
        text-align: right;
      }
      
      .option-price {
        font-size: 20px;
        font-weight: 700;
        color: #1f2937;
        margin-bottom: 2px;
      }
      
      .price-breakdown {
        font-size: 10px;
        color: #64748b;
      }
      
      .booking-footer {
        border-top: 1px solid #e2e8f0;
        padding-top: 20px;
      }
      
      .payment-section {
        margin-bottom: 20px;
      }
      
      .payment-method {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
      }
      
      .payment-icon {
        font-size: 20px;
        width: 40px;
        height: 40px;
        background: white;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      }
      
      .payment-info {
        flex: 1;
      }
      
      .payment-name {
        font-weight: 600;
        color: #1f2937;
        font-size: 14px;
      }
      
      .payment-default {
        color: #64748b;
        font-size: 12px;
      }
      
      .change-payment {
        background: none;
        border: 1px solid #d1d5db;
        border-radius: 6px;
        padding: 8px 12px;
        font-size: 12px;
        cursor: pointer;
        color: #374151;
        transition: all 0.2s ease;
      }
      
      .change-payment:hover {
        border-color: #3b82f6;
        color: #3b82f6;
      }
      
      .book-ride-btn {
        width: 100%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        border-radius: 16px;
        padding: 18px;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        position: relative;
        overflow: hidden;
        box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
      }
      
      .book-ride-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
      }
      
      .book-ride-btn:active {
        transform: translateY(0);
      }
      
      .btn-text {
        transition: opacity 0.3s ease;
      }
      
      .btn-loader {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        opacity: 0;
        transition: opacity 0.3s ease;
      }
      
      .book-ride-btn.loading .btn-text {
        opacity: 0;
      }
      
      .book-ride-btn.loading .btn-loader {
        opacity: 1;
      }
      
      .spinner-small {
        width: 20px;
        height: 20px;
        border: 2px solid rgba(255,255,255,0.3);
        border-top: 2px solid white;
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }
      
      .ride-status-panel {
        position: fixed;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 375px;
        max-width: 100%;
        background: linear-gradient(135deg, #dcfce7, #bbf7d0);
        border: 2px solid #16a34a;
        border-radius: 20px 20px 0 0;
        padding: 24px;
        box-shadow: 0 -8px 32px rgba(0,0,0,0.2);
        z-index: 1000;
        animation: slideUpBounce 0.5s ease-out;
      }
      
      .status-progress {
        margin-bottom: 20px;
      }
      
      .progress-bar {
        width: 100%;
        height: 8px;
        background: rgba(255,255,255,0.3);
        border-radius: 4px;
        overflow: hidden;
        margin-bottom: 12px;
      }
      
      .progress-fill {
        height: 100%;
        background: linear-gradient(135deg, #16a34a, #10b981);
        border-radius: 4px;
        transition: width 0.5s ease;
      }
      
      .driver-card {
        background: white;
        border-radius: 16px;
        padding: 20px;
        margin-bottom: 20px;
        box-shadow: 0 4px 16px rgba(0,0,0,0.1);
      }
      
      .driver-info {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      
      .driver-avatar-large {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        overflow: hidden;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      }
      
      .driver-avatar-large img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      
      .driver-details {
        flex: 1;
      }
      
      .driver-name {
        font-size: 18px;
        font-weight: 600;
        color: #1f2937;
        margin-bottom: 4px;
      }
      
      .driver-rating {
        font-size: 14px;
        color: #64748b;
        margin-bottom: 4px;
      }
      
      .vehicle-info {
        font-size: 12px;
        color: #64748b;
      }
      
      .driver-actions {
        display: flex;
        gap: 8px;
      }
      
      .action-btn {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        transition: all 0.2s ease;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      }
      
      .call-btn {
        background: #3b82f6;
        color: white;
      }
      
      .call-btn:hover {
        background: #2563eb;
        transform: translateY(-2px);
      }
      
      .message-btn {
        background: #8b5cf6;
        color: white;
      }
      
      .message-btn:hover {
        background: #7c3aed;
        transform: translateY(-2px);
      }
      
      .ride-progress-status {
        background: rgba(255,255,255,0.7);
        border-radius: 12px;
        padding: 16px;
        margin-bottom: 20px;
      }
      
      .status-step {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 8px 0;
        border-bottom: 1px solid rgba(255,255,255,0.3);
      }
      
      .status-step:last-child {
        border-bottom: none;
      }
      
      .status-step.completed .step-icon {
        background: #10b981;
        color: white;
      }
      
      .status-step.active .step-icon {
        background: #f59e0b;
        color: white;
        animation: pulse 2s infinite;
      }
      
      .step-icon {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: #e5e7eb;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
      }
      
      .step-content {
        flex: 1;
      }
      
      .step-title {
        font-weight: 600;
        color: #1f2937;
        font-size: 14px;
        margin-bottom: 2px;
      }
      
      .step-time {
        font-size: 12px;
        color: #64748b;
      }
      
      .live-tracking {
        background: rgba(16, 185, 129, 0.1);
        border-radius: 12px;
        padding: 16px;
        margin-bottom: 20px;
      }
      
      .tracking-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      
      .speed-info {
        text-align: center;
      }
      
      .speed-value {
        font-size: 24px;
        font-weight: 700;
        color: #10b981;
        line-height: 1;
      }
      
      .speed-unit {
        font-size: 12px;
        color: #64748b;
      }
      
      .eta-info {
        text-align: center;
      }
      
      .eta-label {
        font-size: 12px;
        color: #64748b;
        margin-bottom: 2px;
      }
      
      .eta-value {
        font-size: 20px;
        font-weight: 600;
        color: #1f2937;
      }
      
      .cancel-ride-btn {
        width: 100%;
        background: linear-gradient(135deg, #ef4444, #dc2626);
        color: white;
        border: none;
        border-radius: 12px;
        padding: 14px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
      
      .cancel-ride-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(239, 68, 68, 0.4);
      }
      
      .ride-complete-panel {
        padding: 20px;
        text-align: center;
      }
      
      .complete-header {
        margin-bottom: 32px;
      }
      
      .complete-icon {
        font-size: 64px;
        margin-bottom: 16px;
      }
      
      .complete-header h2 {
        font-size: 24px;
        font-weight: 700;
        color: #1f2937;
        margin-bottom: 8px;
      }
      
      .complete-header p {
        color: #64748b;
        font-size: 16px;
      }
      
      .trip-summary {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 20px;
        margin-bottom: 32px;
      }
      
      .summary-item {
        display: flex;
        justify-content: space-between;
        padding: 8px 0;
        border-bottom: 1px solid #e2e8f0;
      }
      
      .summary-item:last-child {
        border-bottom: none;
      }
      
      .summary-label {
        color: #64748b;
        font-size: 14px;
      }
      
      .summary-value {
        font-weight: 600;
        color: #1f2937;
        font-size: 14px;
      }
      
      .driver-rating {
        margin-bottom: 24px;
      }
      
      .driver-rating h3 {
        font-size: 18px;
        font-weight: 600;
        color: #1f2937;
        margin-bottom: 16px;
      }
      
      .driver-info-small {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        margin-bottom: 16px;
      }
      
      .driver-avatar-small {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: linear-gradient(135deg, #3b82f6, #1d4ed8);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        color: white;
      }
      
      .driver-name {
        font-weight: 600;
        color: #1f2937;
      }
      
      .rating-stars {
        display: flex;
        justify-content: center;
        gap: 8px;
        margin-bottom: 24px;
      }
      
      .star {
        font-size: 32px;
        cursor: pointer;
        transition: all 0.2s ease;
        opacity: 0.3;
      }
      
      .star:hover {
        transform: scale(1.2);
        opacity: 1;
      }
      
      .trip-actions {
        display: flex;
        gap: 12px;
      }
      
      .receipt-btn {
        flex: 1;
        background: #f1f5f9;
        color: #475569;
        border: 1px solid #d1d5db;
        border-radius: 12px;
        padding: 12px;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s ease;
      }
      
      .receipt-btn:hover {
        background: #e2e8f0;
        border-color: #94a3b8;
      }
      
      .new-ride-btn {
        flex: 2;
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        border: none;
        border-radius: 12px;
        padding: 12px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
      }
      
      .new-ride-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
      }
      
      .notifications-panel {
        position: fixed;
        top: 0;
        right: 0;
        width: 320px;
        height: 100vh;
        background: white;
        box-shadow: -4px 0 20px rgba(0,0,0,0.1);
        z-index: 2000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        overflow-y: auto;
      }
      
      .notifications-panel.show {
        transform: translateX(0);
      }
      
      .notifications-header {
        padding: 20px;
        border-bottom: 1px solid #e2e8f0;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      
      .notifications-header h3 {
        font-size: 18px;
        font-weight: 600;
        color: #1f2937;
        margin: 0;
      }
      
      .close-notifications {
        background: none;
        border: none;
        font-size: 24px;
        cursor: pointer;
        color: #64748b;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: all 0.2s ease;
      }
      
      .close-notifications:hover {
        background: #f1f5f9;
        color: #374151;
      }
      
      .notifications-list {
        padding: 8px;
      }
      
      .notification-item {
        display: flex;
        gap: 12px;
        padding: 16px 12px;
        border-radius: 12px;
        margin-bottom: 8px;
        cursor: pointer;
        transition: all 0.2s ease;
        border-left: 3px solid transparent;
      }
      
      .notification-item:hover {
        background: #f8fafc;
      }
      
      .notification-item.unread {
        background: linear-gradient(135deg, #f0f9ff, #e0f2fe);
        border-left-color: #3b82f6;
      }
      
      .notification-icon {
        font-size: 20px;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: #f1f5f9;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      
      .notification-content {
        flex: 1;
      }
      
      .notification-title {
        font-weight: 600;
        color: #1f2937;
        font-size: 14px;
        margin-bottom: 4px;
      }
      
      .notification-message {
        color: #64748b;
        font-size: 13px;
        line-height: 1.4;
        margin-bottom: 4px;
      }
      
      .notification-time {
        color: #9ca3af;
        font-size: 11px;
      }
      
      .profile-panel {
        position: fixed;
        top: 0;
        right: 0;
        width: 320px;
        height: 100vh;
        background: white;
        box-shadow: -4px 0 20px rgba(0,0,0,0.1);
        z-index: 2000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        overflow-y: auto;
      }
      
      .profile-panel.show {
        transform: translateX(0);
      }
      
      .profile-header {
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        padding: 24px 20px;
        display: flex;
        align-items: center;
        gap: 16px;
        position: relative;
      }
      
      .profile-avatar {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: rgba(255,255,255,0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        backdrop-filter: blur(10px);
      }
      
      .profile-info {
        flex: 1;
      }
      
      .profile-name {
        font-size: 20px;
        font-weight: 600;
        margin-bottom: 4px;
      }
      
      .profile-rating {
        font-size: 14px;
        opacity: 0.9;
      }
      
      .close-profile {
        position: absolute;
        top: 16px;
        right: 16px;
        background: rgba(255,255,255,0.2);
        border: none;
        border-radius: 50%;
        width: 32px;
        height: 32px;
        color: white;
        font-size: 18px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(10px);
        transition: all 0.2s ease;
      }
      
      .close-profile:hover {
        background: rgba(255,255,255,0.3);
      }
      
      .profile-content {
        padding: 24px 20px;
      }
      
      .profile-stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;
        margin-bottom: 32px;
        text-align: center;
      }
      
      .stat-item {
        padding: 16px 12px;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
      }
      
      .stat-value {
        font-size: 24px;
        font-weight: 700;
        color: #1f2937;
        margin-bottom: 4px;
      }
      
      .stat-label {
        font-size: 12px;
        color: #64748b;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
      
      .profile-menu {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      
      .menu-item {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 16px 12px;
        border-radius: 12px;
        cursor: pointer;
        transition: all 0.2s ease;
        border: 1px solid transparent;
      }
      
      .menu-item:hover {
        background: #f8fafc;
        border-color: #e2e8f0;
        transform: translateX(4px);
      }
      
      .menu-icon {
        font-size: 18px;
        width: 40px;
        height: 40px;
        border-radius: 10px;
        background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      
      .menu-text {
        font-weight: 500;
        color: #374151;
      }
      
      .loading-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0,0,0,0.7);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 3000;
        backdrop-filter: blur(4px);
      }
      
      .loading-spinner {
        width: 60px;
        height: 60px;
        border: 4px solid rgba(255,255,255,0.3);
        border-top: 4px solid white;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin-bottom: 24px;
      }
      
      .loading-text {
        color: white;
        font-size: 18px;
        font-weight: 500;
        text-align: center;
      }
      
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
      
      @keyframes pulse {
        0%, 100% { 
          opacity: 1;
          transform: scale(1);
        }
        50% { 
          opacity: 0.7;
          transform: scale(0.95);
        }
      }
      
      @keyframes slideUpBounce {
        0% { 
          transform: translateX(-50%) translateY(100%); 
          opacity: 0; 
        }
        70% { 
          transform: translateX(-50%) translateY(-10px); 
        }
        100% { 
          transform: translateX(-50%) translateY(0); 
          opacity: 1; 
        }
      }
      
      .slide-up {
        animation: slideUp 0.3s ease-out;
      }
      
      @keyframes slideUp {
        from { 
          transform: translateY(100%); 
          opacity: 0; 
        }
        to { 
          transform: translateY(0); 
          opacity: 1; 
        }
      }
      
      .fade-in {
        animation: fadeIn 0.5s ease-out;
      }
      
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      
      @media (max-width: 375px) {
        .rider-app-container {
          max-width: 100%;
        }
        
        .ride-status-panel {
          width: 100%;
        }
        
        .notifications-panel,
        .profile-panel {
          width: 100%;
        }
      }
    `;
    document.head.appendChild(styleSheet);

    initializeMap();
    requestLocation();
    startNotificationSystem();
    loadRideHistory();
    updateWeather();
    
    return () => {
      document.head.removeChild(styleSheet);
    };
  }, []);

  const initializeMap = () => {
    if (!window.google || !mapRef.current) return;

    const mapOptions = {
      zoom: 15,
      center: { lat: 40.7128, lng: -74.0060 },
      styles: [
        {
          featureType: 'poi',
          elementType: 'labels',
          stylers: [{ visibility: 'off' }]
        },
        {
          featureType: 'transit',
          elementType: 'labels',
          stylers: [{ visibility: 'off' }]
        }
      ],
      disableDefaultUI: true,
      zoomControl: false,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false
    };

    const newMap = new window.google.maps.Map(mapRef.current, mapOptions);
    const newDirectionsService = new window.google.maps.DirectionsService();
    const newDirectionsRenderer = new window.google.maps.DirectionsRenderer({
      suppressMarkers: true,
      polylineOptions: {
        strokeColor: '#3b82f6',
        strokeWeight: 6,
        strokeOpacity: 0.8
      }
    });

    newDirectionsRenderer.setMap(newMap);
    setMap(newMap);
    setDirectionsService(newDirectionsService);
    setDirectionsRenderer(newDirectionsRenderer);

    newMap.addListener('click', (event: any) => {
      handleMapClick(event.latLng);
    });

    simulateNearbyDrivers(newMap);
  };

  const requestLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCurrentLocation(location);
          
          if (map) {
            map.setCenter(location);
            addCurrentLocationMarker(location);
          }
        },
        (error) => {
          console.error('Error getting location:', error);
          const defaultLocation = { lat: 40.7128, lng: -74.0060 };
          setCurrentLocation(defaultLocation);
          if (map) {
            map.setCenter(defaultLocation);
            addCurrentLocationMarker(defaultLocation);
          }
        }
      );
    }
  };

  const addCurrentLocationMarker = (location: any) => {
    if (!map || !window.google) return;

    new window.google.maps.Marker({
      position: location,
      map: map,
      title: 'Your Location',
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 12,
        fillColor: '#3b82f6',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 3
      },
      animation: window.google.maps.Animation.DROP
    });
  };

  const simulateNearbyDrivers = (mapInstance: any) => {
    const drivers = [
      { lat: 40.7138, lng: -74.0050, name: 'John D.', rating: 4.9, eta: 2 },
      { lat: 40.7118, lng: -74.0070, name: 'Sarah M.', rating: 4.8, eta: 3 },
      { lat: 40.7148, lng: -74.0040, name: 'Mike R.', rating: 4.7, eta: 5 }
    ];

    drivers.forEach(driver => {
      const marker = new window.google.maps.Marker({
        position: { lat: driver.lat, lng: driver.lng },
        map: mapInstance,
        title: `${driver.name} - ${driver.eta} min away`,
        icon: {
          url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="14" fill="#10b981" stroke="white" stroke-width="2"/>
              <text x="16" y="20" text-anchor="middle" fill="white" font-size="14" font-family="Arial">🚗</text>
            </svg>
          `)}`,
          scaledSize: new window.google.maps.Size(32, 32),
          anchor: new window.google.maps.Point(16, 16)
        }
      });
      
      // Animate driver movement
      setInterval(() => {
        const currentPos = marker.getPosition();
        if (currentPos) {
          const newLat = currentPos.lat() + (Math.random() - 0.5) * 0.001;
          const newLng = currentPos.lng() + (Math.random() - 0.5) * 0.001;
          marker.setPosition(new window.google.maps.LatLng(newLat, newLng));
        }
      }, 5000);
    });
  };

  const searchDestination = () => {
    if (!destinationInput || !window.google || !map) return;

    const service = new window.google.maps.places.PlacesService(map);
    const request = {
      query: destinationInput,
      fields: ['name', 'geometry', 'formatted_address']
    };

    service.textSearch(request, (results: any, status: any) => {
      if (status === window.google.maps.places.PlacesServiceStatus.OK && results[0]) {
        const place = results[0];
        const destination = place.geometry.location;

        addDestinationMarker(destination, place.name);
        calculateRoute(currentLocation, destination);
        setCurrentStep('booking');
      }
    });
  };

  const addDestinationMarker = (position: any, title: string) => {
    if (!map || !window.google) return;

    new window.google.maps.Marker({
      position: position,
      map: map,
      title: title,
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 12,
        fillColor: '#ef4444',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 3
      },
      animation: window.google.maps.Animation.DROP
    });
  };

  const calculateRoute = (origin: any, destination: any) => {
    if (!directionsService || !directionsRenderer) return;

    const request = {
      origin: origin,
      destination: destination,
      travelMode: window.google.maps.TravelMode.DRIVING
    };

    directionsService.route(request, (result: any, status: any) => {
      if (status === 'OK') {
        directionsRenderer.setDirections(result);
        
        const bounds = new window.google.maps.LatLngBounds();
        bounds.extend(origin);
        bounds.extend(destination);
        map.fitBounds(bounds, { padding: 100 });
      }
    });
  };

  const handleMapClick = (latLng: any) => {
    if (currentStep === 'location') {
      addDestinationMarker(latLng, 'Selected Location');
      calculateRoute(currentLocation, latLng);
      setCurrentStep('booking');
    }
  };

  const bookRide = () => {
    setCurrentStep('ride-active');
    const ride = {
      step: 0,
      progress: 0,
      driverId: 'D123',
      driverName: 'John Driver',
      estimatedTime: 12
    };
    setCurrentRide(ride);
    startRideSimulation(ride);
  };

  const startRideSimulation = (ride: any) => {
    const steps = [
      { delay: 2000, step: 1, progress: 25, message: 'Driver found!' },
      { delay: 8000, step: 2, progress: 50, message: 'Driver arrived!' },
      { delay: 3000, step: 3, progress: 75, message: 'On your way!' },
      { delay: 15000, step: 4, progress: 100, message: 'Trip completed!' }
    ];

    let stepIndex = 0;
    const simulateStep = () => {
      if (stepIndex >= steps.length) {
        setCurrentStep('ride-complete');
        return;
      }

      setTimeout(() => {
        const currentStepData = steps[stepIndex];
        setCurrentRide((prev: any) => ({
          ...prev,
          step: currentStepData.step,
          progress: currentStepData.progress
        }));
        addNotification('🚗', 'Ride Update', currentStepData.message);
        stepIndex++;
        simulateStep();
      }, steps[stepIndex].delay);
    };

    simulateStep();
  };

  const startNotificationSystem = () => {
    setNotifications([
      {
        id: 1,
        icon: '🎉',
        title: 'Welcome bonus!',
        message: 'Get 20% off your next 3 rides',
        time: '2 min ago',
        read: false
      },
      {
        id: 2,
        icon: '⭐',
        title: 'Rate your last ride',
        message: 'How was your trip with Sarah?',
        time: '1 hour ago',
        read: false
      },
      {
        id: 3,
        icon: '💳',
        title: 'Payment successful',
        message: '$12.50 charged to Visa ****4567',
        time: '2 hours ago',
        read: true
      }
    ]);
  };

  const loadRideHistory = () => {
    setRideHistory([
      { destination: 'Starbucks Coffee', date: '2 hours ago', price: '$12.50' },
      { destination: 'Downtown Office', date: 'Yesterday', price: '$8.75' },
      { destination: 'Airport Terminal', date: '3 days ago', price: '$45.20' }
    ]);
  };

  const updateWeather = () => {
    const weather = {
      temp: Math.floor(Math.random() * 30) + 60,
      condition: ['☀️ Sunny', '⛅ Partly Cloudy', '🌧️ Rainy'][Math.floor(Math.random() * 3)]
    };
    setWeatherData(weather);
  };

  const addNotification = (icon: string, title: string, message: string) => {
    const notification = {
      id: Date.now(),
      icon,
      title,
      message,
      time: 'now',
      read: false
    };
    
    setNotifications(prev => [notification, ...prev]);
  };

  const startNewRide = () => {
    setCurrentStep('location');
    setCurrentRide(null);
    setDestinationInput('');
    
    if (directionsRenderer) {
      directionsRenderer.setDirections({routes: []});
    }
  };

  const getRideTypePrice = () => {
    const prices = {
      economy: '$12.50',
      premium: '$18.75',
      xl: '$22.00'
    };
    return prices[selectedRideType as keyof typeof prices] || '$12.50';
  };

  const toggleNotifications = () => {
    const panel = document.getElementById('notificationsPanel');
    if (panel) {
      const isVisible = panel.classList.contains('show');
      if (isVisible) {
        panel.classList.remove('show');
      } else {
        panel.classList.add('show');
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      }
    }
  };

  const toggleProfile = () => {
    const panel = document.getElementById('profilePanel');
    if (panel) {
      const isVisible = panel.classList.contains('show');
      if (isVisible) {
        panel.classList.remove('show');
      } else {
        panel.classList.add('show');
      }
    }
  };

  const rateDriver = (rating: number) => {
    addNotification('⭐', 'Rating Submitted', `Thank you for rating ${rating} stars!`);
    setTimeout(() => startNewRide(), 2000);
  };

  return (
    <div className="rider-app-container">
      {/* Header */}
      <div className="rider-header">
        <div className="location-bar">
          <div className="location-icon">📍</div>
          <div className="location-text">
            <div className="current-location">Locating you...</div>
            <div className="location-subtext">Tap to change pickup location</div>
          </div>
        </div>
        <div className="header-actions">
          <button className="notification-btn" onClick={toggleNotifications}>
            🔔
            <span className="notification-badge">{notifications.filter(n => !n.read).length}</span>
          </button>
          <div className="profile-btn" onClick={toggleProfile}>👤</div>
        </div>
      </div>

      {/* Map Area */}
      <div className="rider-map-container">
        <div 
          ref={mapRef}
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '12px'
          }}
        />
        <div className="map-overlay">
          <button 
            className="current-location-btn"
            onClick={() => {
              if (currentLocation && map) {
                map.setCenter(currentLocation);
                map.setZoom(16);
              }
            }}
          >
            🎯
          </button>
          {currentStep === 'ride-active' && (
            <div className="ride-timer">
              <div className="timer-text">Ride Time</div>
              <div className="timer-value">12:34</div>
            </div>
          )}
        </div>
      </div>

      {/* Weather Widget */}
      <div className="weather-widget">
        <div className="weather-icon">{weatherData.condition.split(' ')[0]}</div>
        <div className="weather-info">
          <div className="weather-temp">{weatherData.temp}°F</div>
          <div className="weather-desc">{weatherData.condition.split(' ').slice(1).join(' ')}</div>
        </div>
      </div>

      {/* Bottom Panel */}
      <div className="bottom-panel">
        {/* Location Search */}
        {currentStep === 'location' && (
          <div className="location-setup fade-in">
            <div className="panel-header">
              <h2>🎯 Where to?</h2>
              <div className="search-suggestions">
                <div className="suggestion-chip" onClick={() => setDestinationInput('Home')}>🏠 Home</div>
                <div className="suggestion-chip" onClick={() => setDestinationInput('Work')}>💼 Work</div>
                <div className="suggestion-chip" onClick={() => setDestinationInput('Airport')}>✈️ Airport</div>
              </div>
            </div>
            
            <div className="search-container">
              <div className="search-input-wrapper">
                <input
                  type="text"
                  value={destinationInput}
                  onChange={(e) => setDestinationInput(e.target.value)}
                  placeholder="Enter destination or tap on map"
                  className="destination-input"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      searchDestination();
                    }
                  }}
                />
              </div>
              <button
                onClick={searchDestination}
                className="search-btn"
              >
                🔍
              </button>
              <button className="voice-search-btn">🎤</button>
            </div>

            <div className="recent-destinations">
              <h4>📍 Recent destinations</h4>
              <div className="destination-list">
                {rideHistory.map((ride, index) => (
                  <div key={index} className="destination-item">
                    <div className="destination-icon">📍</div>
                    <div className="destination-info">
                      <div className="destination-name">{ride.destination}</div>
                      <div className="destination-address">{ride.date}</div>
                    </div>
                    <div className="destination-distance">{ride.price}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Booking Interface */}
        {currentStep === 'booking' && (
          <div className="booking-panel slide-up">
            <div className="route-summary">
              <div className="route-info-header">
                <div className="route-time">
                  <span className="time-value">12</span>
                  <span className="time-unit">min</span>
                </div>
                <div className="route-details">
                  <div className="distance">3.2 mi</div>
                  <div className="traffic-status">✅ Light traffic</div>
                </div>
                <div className="route-price">
                  <span className="price-value">{getRideTypePrice()}</span>
                </div>
              </div>
            </div>
            
            <div className="ride-options-container">
              <h3>🚗 Choose your ride</h3>
              <div className="ride-options">
                <div 
                  className={`ride-option ${selectedRideType === 'economy' ? 'selected' : ''}`}
                  onClick={() => setSelectedRideType('economy')}
                >
                  <div className="option-content">
                    <div className="option-icon">🚗</div>
                    <div className="option-info">
                      <div className="option-name">RideShare</div>
                      <div className="option-features">Affordable • 4 seats</div>
                      <div className="option-time">
                        <span className="eta-dot"></span>
                        2 min away
                      </div>
                    </div>
                    <div className="option-pricing">
                      <div className="option-price">$12.50</div>
                      <div className="price-breakdown">Base + time + distance</div>
                    </div>
                  </div>
                </div>
                
                <div 
                  className={`ride-option ${selectedRideType === 'premium' ? 'selected' : ''}`}
                  onClick={() => setSelectedRideType('premium')}
                >
                  <div className="option-content">
                    <div className="option-icon">🚙</div>
                    <div className="option-info">
                      <div className="option-name">Premium</div>
                      <div className="option-features">Luxury • High-end cars</div>
                      <div className="option-time">
                        <span className="eta-dot"></span>
                        4 min away
                      </div>
                    </div>
                    <div className="option-pricing">
                      <div className="option-price">$18.75</div>
                      <div className="price-breakdown">Premium experience</div>
                    </div>
                  </div>
                </div>
                
                <div 
                  className={`ride-option ${selectedRideType === 'xl' ? 'selected' : ''}`}
                  onClick={() => setSelectedRideType('xl')}
                >
                  <div className="option-content">
                    <div className="option-icon">🚐</div>
                    <div className="option-info">
                      <div className="option-name">RideXL</div>
                      <div className="option-features">6+ passengers • Extra space</div>
                      <div className="option-time">
                        <span className="eta-dot"></span>
                        6 min away
                      </div>
                    </div>
                    <div className="option-pricing">
                      <div className="option-price">$22.00</div>
                      <div className="price-breakdown">Group travel</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="booking-footer">
              <div className="payment-section">
                <div className="payment-method">
                  <div className="payment-icon">💳</div>
                  <div className="payment-info">
                    <div className="payment-name">Visa ****4567</div>
                    <div className="payment-default">Default payment</div>
                  </div>
                  <button className="change-payment">Change</button>
                </div>
              </div>
              <button onClick={bookRide} className="book-ride-btn">
                <span className="btn-text">🚀 Request {selectedRideType.charAt(0).toUpperCase() + selectedRideType.slice(1)} - {getRideTypePrice()}</span>
              </button>
            </div>
          </div>
        )}

        {/* Trip Complete */}
        {currentStep === 'ride-complete' && (
          <div className="ride-complete-panel slide-up">
            <div className="complete-header">
              <div className="complete-icon">🎉</div>
              <h2>Trip completed!</h2>
              <p>Hope you enjoyed your ride</p>
            </div>
            
            <div className="trip-summary">
              <div className="summary-item">
                <div className="summary-label">Total fare</div>
                <div className="summary-value">{getRideTypePrice()}</div>
              </div>
              <div className="summary-item">
                <div className="summary-label">Trip time</div>
                <div className="summary-value">14 min</div>
              </div>
              <div className="summary-item">
                <div className="summary-label">Distance</div>
                <div className="summary-value">3.2 mi</div>
              </div>
            </div>

            <div className="driver-rating">
              <h3>⭐ Rate your driver</h3>
              <div className="driver-info-small">
                <div className="driver-avatar-small">JD</div>
                <div className="driver-name">John Driver</div>
              </div>
              <div className="rating-stars">
                {[1, 2, 3, 4, 5].map(star => (
                  <span
                    key={star}
                    className="star"
                    onClick={() => rateDriver(star)}
                    style={{ opacity: 0.3 }}
                    onMouseEnter={(e) => {
                      const stars = document.querySelectorAll('.star');
                      stars.forEach((s, i) => {
                        (s as HTMLElement).style.opacity = i < star ? '1' : '0.3';
                      });
                    }}
                  >
                    ⭐
                  </span>
                ))}
              </div>
            </div>

            <div className="trip-actions">
              <button className="receipt-btn">📧 Email receipt</button>
              <button onClick={startNewRide} className="new-ride-btn">🚗 Book another ride</button>
            </div>
          </div>
        )}
      </div>

      {/* Active Ride Status */}
      {currentStep === 'ride-active' && currentRide && (
        <div className="ride-status-panel">
          <div className="status-progress">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${currentRide.progress}%` }}></div>
            </div>
          </div>

          <div className="driver-card">
            <div className="driver-info">
              <div className="driver-avatar-large">
                <img src="https://ui-avatars.com/api/?name=John+Driver&background=3b82f6&color=fff" alt="Driver" />
              </div>
              <div className="driver-details">
                <div className="driver-name">{currentRide.driverName}</div>
                <div className="driver-rating">⭐ 4.9 • 1,247 trips</div>
                <div className="vehicle-info">Honda Civic • ABC-123</div>
              </div>
              <div className="driver-actions">
                <button className="action-btn call-btn">📞</button>
                <button className="action-btn message-btn">💬</button>
              </div>
            </div>
          </div>

          <div className="ride-progress-status">
            <div className={`status-step ${currentRide.step >= 1 ? 'completed' : 'active'}`}>
              <div className="step-icon">{currentRide.step >= 1 ? '✅' : '🚗'}</div>
              <div className="step-content">
                <div className="step-title">{currentRide.step >= 1 ? 'Driver found' : 'Finding driver'}</div>
                <div className="step-time">{currentRide.step >= 1 ? 'Found in 8 seconds' : 'Searching...'}</div>
              </div>
            </div>
            
            <div className={`status-step ${currentRide.step >= 2 ? 'completed' : currentRide.step === 1 ? 'active' : ''}`}>
              <div className="step-icon">{currentRide.step >= 2 ? '✅' : '📍'}</div>
              <div className="step-content">
                <div className="step-title">{currentRide.step >= 2 ? 'Driver arrived' : 'Driver en route'}</div>
                <div className="step-time">{currentRide.step >= 2 ? 'Waiting for you' : '2 min away'}</div>
              </div>
            </div>

            <div className={`status-step ${currentRide.step >= 3 ? 'active' : ''}`}>
              <div className="step-icon">🎯</div>
              <div className="step-content">
                <div className="step-title">On your way</div>
                <div className="step-time">12 min to destination</div>
              </div>
            </div>
          </div>

          {currentRide.step >= 3 && (
            <div className="live-tracking">
              <div className="tracking-info">
                <div className="speed-info">
                  <div className="speed-value">35</div>
                  <div className="speed-unit">mph</div>
                </div>
                <div className="eta-info">
                  <div className="eta-label">Arriving in</div>
                  <div className="eta-value">12 min</div>
                </div>
              </div>
            </div>
          )}

          <button 
            className="cancel-ride-btn" 
            onClick={() => {
              if (confirm('Are you sure you want to cancel this ride?')) {
                startNewRide();
              }
            }}
          >
            ❌ Cancel ride
          </button>
        </div>
      )}

      {/* Notifications Panel */}
      <div className="notifications-panel" id="notificationsPanel">
        <div className="notifications-header">
          <h3>🔔 Notifications</h3>
          <button className="close-notifications" onClick={toggleNotifications}>×</button>
        </div>
        <div className="notifications-list">
          {notifications.map(notif => (
            <div key={notif.id} className={`notification-item ${notif.read ? '' : 'unread'}`}>
              <div className="notification-icon">{notif.icon}</div>
              <div className="notification-content">
                <div className="notification-title">{notif.title}</div>
                <div className="notification-message">{notif.message}</div>
                <div className="notification-time">{notif.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Profile Panel */}
      <div className="profile-panel" id="profilePanel">
        <div className="profile-header">
          <div className="profile-avatar">👤</div>
          <div className="profile-info">
            <div className="profile-name">John Rider</div>
            <div className="profile-rating">⭐ 4.8 • Gold Member</div>
          </div>
          <button className="close-profile" onClick={toggleProfile}>×</button>
        </div>
        <div className="profile-content">
          <div className="profile-stats">
            <div className="stat-item">
              <div className="stat-value">{rideHistory.length}</div>
              <div className="stat-label">Total Rides</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">$247</div>
              <div className="stat-label">This Month</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">4.8</div>
              <div className="stat-label">Rating</div>
            </div>
          </div>
          <div className="profile-menu">
            <div className="menu-item">
              <div className="menu-icon">📋</div>
              <div className="menu-text">Ride History</div>
            </div>
            <div className="menu-item">
              <div className="menu-icon">💳</div>
              <div className="menu-text">Payment Methods</div>
            </div>
            <div className="menu-item">
              <div className="menu-icon">⚙️</div>
              <div className="menu-text">Settings</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
