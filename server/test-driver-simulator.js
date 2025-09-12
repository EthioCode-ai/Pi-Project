const io = require('socket.io-client');

class DriverSimulator {
  constructor(driverId, driverName, lat, lng, serverUrl = 'http://localhost:3001') {
    this.driverId = driverId;
    this.driverName = driverName;
    this.lat = lat;
    this.lng = lng;
    this.serverUrl = serverUrl;
    this.socket = null;
    this.shouldReject = false;
    this.rejectAfterMs = 0;
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.socket = io(this.serverUrl);
      
      this.socket.on('connect', () => {
        console.log(`🚗 Driver ${this.driverName} connected with socket ${this.socket.id}`);
        
        // Authenticate as driver
        this.socket.emit('authenticate', {
          token: this.generateTestToken(),
          userType: 'driver'
        });
        
        // Set initial location and availability
        this.socket.emit('driver-location-update', {
          latitude: this.lat,
          longitude: this.lng,
          heading: 45,
          speed: 0,
          isAvailable: true
        });
        
        resolve();
      });

      this.socket.on('ride-request', (request) => {
        console.log(`📱 ${this.driverName} received ride request:`, request.id);
        
        if (this.shouldReject) {
          setTimeout(() => {
            console.log(`❌ ${this.driverName} REJECTING ride ${request.id}`);
            this.socket.emit('driver-response', {
              requestId: request.id,
              action: 'reject',
              reason: 'Driver busy - testing rejection cascade'
            });
          }, this.rejectAfterMs);
        } else {
          console.log(`✅ ${this.driverName} would accept ride ${request.id}`);
          this.socket.emit('driver-response', {
            requestId: request.id,
            action: 'accept'
          });
        }
      });

      this.socket.on('connect_error', reject);
    });
  }

  setRejectBehavior(shouldReject, delayMs = 2000) {
    this.shouldReject = shouldReject;
    this.rejectAfterMs = delayMs;
    console.log(`🎯 ${this.driverName} configured to ${shouldReject ? 'REJECT' : 'ACCEPT'} rides${shouldReject ? ` after ${delayMs}ms` : ''}`);
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      console.log(`🔌 Driver ${this.driverName} disconnected`);
    }
  }

  generateTestToken() {
    // Simple test token for simulation
    return `test-driver-${this.driverId}`;
  }
}

// Export for use in tests
module.exports = DriverSimulator;

// Command line usage example
if (require.main === module) {
  console.log('🚀 Starting Driver Simulator for Cascading Rejection Testing...');
  
  const drivers = [
    new DriverSimulator('01234567-8901-2345-6789-012345678901', 'TestDriver1', 36.3650, -94.2100),
    new DriverSimulator('01234567-8901-2345-6789-012345678902', 'TestDriver2', 36.3700, -94.2150),
    new DriverSimulator('01234567-8901-2345-6789-012345678903', 'TestDriver3', 36.3750, -94.2200)
  ];

  // Configure rejection behavior for testing
  drivers[0].setRejectBehavior(true, 3000);  // Reject after 3s
  drivers[1].setRejectBehavior(true, 2000);  // Reject after 2s  
  drivers[2].setRejectBehavior(false);       // Accept

  // Connect all drivers
  Promise.all(drivers.map(driver => driver.connect()))
    .then(() => {
      console.log('✅ All test drivers connected and ready for cascading rejection test!');
      console.log('💡 Run your ride request test now - Driver1 & Driver2 will reject, Driver3 will accept');
      
      // Keep running until interrupted
      process.on('SIGINT', () => {
        console.log('\n🛑 Shutting down driver simulators...');
        drivers.forEach(driver => driver.disconnect());
        process.exit(0);
      });
    })
    .catch(console.error);
}