# Overview

This is a comprehensive premium rideshare platform called "π" (Pi) that provides both rider and driver applications along with an advanced administrative dashboard. The system features real-time ride dispatching, surge pricing, airport queue management, driver earnings tracking, and dispute resolution. It's built as a modern web application with React/TypeScript frontend and Node.js/Express backend, designed for scalable rideshare operations.

## Recent Critical Updates

### September 7, 2025 - Dashboard Real-Time Data Integration COMPLETE
- **MAJOR ACHIEVEMENT**: Dashboard transformed from mock data to live real-time rideshare operations center
- **Socket.IO Integration**: Established bidirectional real-time communication between Dashboard and server
- **Live Driver Tracking**: Dashboard now displays actual online drivers with GPS coordinates on map
- **Dynamic Scorecards**: "Online Drivers" count updates instantly from real database queries
- **Real-Time Updates**: Dashboard receives driver-availability-update and pending-requests-update events
- **Result**: Dashboard shows genuine platform statistics and live driver locations
- **Impact**: Admin dashboard now provides actual operational visibility instead of static demo data

### September 8, 2025 - Rider Authentication Component Fixed
- **FIXED CRITICAL ISSUE**: Resolved blank Rider authentication page that prevented rider login
- **Issue**: Original RiderAuth component had complex structure with multiple views causing silent render failures
- **Solution**: Replaced with streamlined RiderAuthFixed component with essential login functionality
- **Result**: Functional Sign In/Sign Up page with email validation, password visibility toggle, and working notifications
- **Impact**: Riders can now successfully access authentication system required for ride requests
- **Note**: Maintains existing credentials (test@rider.com/myRider1) for system testing

### September 7, 2025 - Major Mileage Calculation Bug Fix  
- **FIXED CRITICAL BUG**: Replaced flawed Haversine formula with Google Maps Directions API for accurate fare pricing
- **Issue**: App was undercharging by 3.3 miles (showed 6.7 miles vs Google Maps' 10+ miles for XNA Airport route)
- **Solution**: Implemented `calculateDrivingDistance()` function using Google Maps API for real driving distance
- **Result**: Now shows accurate 12.02 miles matching Google Maps exactly
- **Impact**: Prevents significant revenue loss from under-pricing rides

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: React Router DOM v7 for single-page application navigation
- **State Management**: React hooks and local state management (no external state library)
- **Styling**: CSS-in-JS with inline styles for component-based styling
- **Maps Integration**: Google Maps JavaScript API with Places, Geometry, and Advanced Markers libraries
- **Charts**: Recharts library for data visualization and analytics dashboards
- **Icons**: Lucide React for consistent iconography throughout the application

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database**: PostgreSQL with connection pooling for scalable data management
- **Authentication**: JWT-based authentication with bcrypt for password hashing
- **Real-time Communication**: Socket.IO for live ride tracking and driver-rider communication
- **Security**: Helmet for HTTP headers, rate limiting, and CORS configuration
- **File Uploads**: Multer for handling driver document verification uploads

## Key Features & Components
- **Multi-app Structure**: Separate rider mobile app, driver app, and admin dashboard
- **Real-time Tracking**: Live GPS tracking with Socket.IO for ride coordination
- **Surge Pricing**: Dynamic pricing based on demand and supply algorithms
- **Airport Integration**: Specialized queue management for airport pickups
- **Payment Processing**: Multiple payment method support including digital wallets
- **Driver Onboarding**: Complete verification system with document upload
- **Analytics Dashboard**: Comprehensive reporting with charts and KPI tracking
- **Dispute Resolution**: Built-in system for handling rider-driver conflicts
- **Corporate Discount System**: Workplace-based discount programs with work ID verification

## Data Architecture
- **Database Schema**: Comprehensive tables for users, rides, payments, driver verification, corporate discounts
- **Location Services**: Integration with Google Maps for geocoding and routing
- **Market Management**: Multi-city support with configurable pricing and zones
- **Queue Systems**: Airport-specific driver queue management with wait time tracking
- **Corporate Discount Management**: Complete workflow for workplace discount applications and approvals

## Security & Compliance
- **Rate Limiting**: Express rate limiting and slow-down middleware
- **Input Validation**: Server-side validation for all API endpoints
- **File Security**: Secure document upload handling for driver verification
- **Environment Variables**: Secure configuration management for API keys and secrets

# External Dependencies

## Google Services
- **Google Maps API**: Core mapping functionality, places autocomplete, and routing
- **Google Pay API**: Digital wallet payment integration
- **Google Vision API**: Document verification for driver onboarding (configured)

## Payment Processing
- **Stripe**: Primary payment processor for ride transactions
- **Apple Pay**: Native iOS payment integration
- **Plaid**: Banking verification for driver payouts and account linking

## Communication Services
- **Twilio**: SMS notifications and two-factor authentication
- **Nodemailer**: Email service for notifications and receipts
- **Socket.IO**: Real-time WebSocket communication for live tracking

## Development Infrastructure
- **PostgreSQL**: Primary database for production data storage
- **Replit**: Development environment with integrated database hosting
- **HTTP Server**: Static file serving for the mobile rider application

## Background Services
- **Checkr API**: Background check processing for driver verification (configured)
- **Google Auth Library**: OAuth integration for social login options

## Additional APIs & Services
- **QR Server**: QR code generation for mobile app distribution
- **Weather APIs**: Demand forecasting integration (weather impact on ride requests)
- **Banking APIs**: Driver payout processing and financial verification