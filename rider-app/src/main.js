
// Rider App Main JavaScript
class RiderApp {
  constructor() {
    this.currentLocation = null;
    this.map = null;
    this.directionsService = null;
    this.directionsRenderer = null;
    this.pickupMarker = null;
    this.destinationMarker = null;
    this.driverMarkers = [];
    this.currentStep = 'location'; // location, destination, booking, ride-active
    this.rideData = null;
    
    this.init();
  }

  init() {
    this.renderApp();
    this.requestLocation();
    this.simulateNearbyDrivers();
  }

  renderApp() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="mobile-container">
        <!-- Header -->
        <div class="header">
          <div class="location-bar">
            <div class="location-icon">📍</div>
            <div class="location-text">
              <div class="current-location">Locating you...</div>
              <div class="location-subtext">Tap to change pickup location</div>
            </div>
            <div class="profile-btn">👤</div>
          </div>
        </div>

        <!-- Map Container -->
        <div id="map" class="map-container"></div>

        <!-- Bottom Panel -->
        <div class="bottom-panel" id="bottomPanel">
          ${this.renderBottomContent()}
        </div>

        <!-- Ride Status Overlay -->
        <div class="ride-status" id="rideStatus" style="display: none;">
          <div class="ride-status-content">
            <div class="driver-info">
              <div class="driver-avatar">🚗</div>
              <div class="driver-details">
                <div class="driver-name">John Driver</div>
                <div class="driver-rating">⭐ 4.9 • Honda Civic</div>
                <div class="driver-license">ABC 123</div>
              </div>
              <div class="driver-actions">
                <button class="call-btn">📞</button>
                <button class="message-btn">💬</button>
              </div>
            </div>
            <div class="ride-progress">
              <div class="progress-step active">
                <div class="step-icon">📍</div>
                <div class="step-text">Driver en route</div>
                <div class="step-time">2 min away</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.attachEventListeners();
    this.initializeMap();
  }

  renderBottomContent() {
    switch(this.currentStep) {
      case 'location':
        return `
          <div class="location-setup">
            <h2>Where to?</h2>
            <div class="search-container">
              <input type="text" id="destinationInput" placeholder="Enter destination" class="destination-input">
              <button id="searchBtn" class="search-btn">🔍</button>
            </div>
            <div class="quick-actions">
              <div class="quick-action">
                <div class="action-icon">🏠</div>
                <div class="action-text">Home</div>
              </div>
              <div class="quick-action">
                <div class="action-icon">💼</div>
                <div class="action-text">Work</div>
              </div>
              <div class="quick-action">
                <div class="action-icon">✈️</div>
                <div class="action-text">Airport</div>
              </div>
            </div>
          </div>
        `;
      case 'booking':
        return `
          <div class="booking-panel">
            <div class="route-info">
              <div class="route-details">
                <div class="time-distance">
                  <span class="time">12 min</span>
                  <span class="distance">3.2 mi</span>
                </div>
                <div class="route-line"></div>
              </div>
            </div>
            
            <div class="ride-options">
              <div class="ride-option selected" data-type="economy">
                <div class="option-icon">🚗</div>
                <div class="option-info">
                  <div class="option-name">RideShare</div>
                  <div class="option-time">2 min away</div>
                </div>
                <div class="option-price">$12.50</div>
              </div>
              
              <div class="ride-option" data-type="premium">
                <div class="option-icon">🚙</div>
                <div class="option-info">
                  <div class="option-name">Premium</div>
                  <div class="option-time">4 min away</div>
                </div>
                <div class="option-price">$18.75</div>
              </div>
              
              <div class="ride-option" data-type="xl">
                <div class="option-icon">🚐</div>
                <div class="option-info">
                  <div class="option-name">RideXL</div>
                  <div class="option-time">6 min away</div>
                </div>
                <div class="option-price">$22.00</div>
              </div>
            </div>

            <div class="booking-actions">
              <div class="payment-method">
                <span>💳 **** 4567</span>
                <span>▼</span>
              </div>
              <button id="bookRideBtn" class="book-ride-btn">Book RideShare</button>
            </div>
          </div>
        `;
      default:
        return '';
    }
  }

  attachEventListeners() {
    // Destination search
    const destinationInput = document.getElementById('destinationInput');
    const searchBtn = document.getElementById('searchBtn');
    
    if (destinationInput) {
      destinationInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.searchDestination(destinationInput.value);
        }
      });
    }

    if (searchBtn) {
      searchBtn.addEventListener('click', () => {
        this.searchDestination(destinationInput.value);
      });
    }

    // Book ride button
    const bookRideBtn = document.getElementById('bookRideBtn');
    if (bookRideBtn) {
      bookRideBtn.addEventListener('click', () => {
        this.bookRide();
      });
    }

    // Ride options
    document.querySelectorAll('.ride-option').forEach(option => {
      option.addEventListener('click', () => {
        document.querySelectorAll('.ride-option').forEach(opt => opt.classList.remove('selected'));
        option.classList.add('selected');
      });
    });
  }

  initializeMap() {
    const mapOptions = {
      zoom: 15,
      center: { lat: 40.7128, lng: -74.0060 }, // Default to NYC
      styles: [
        {
          featureType: 'poi',
          elementType: 'labels',
          stylers: [{ visibility: 'off' }]
        }
      ],
      disableDefaultUI: true,
      zoomControl: true,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false
    };

    this.map = new google.maps.Map(document.getElementById('map'), mapOptions);
    this.directionsService = new google.maps.DirectionsService();
    this.directionsRenderer = new google.maps.DirectionsRenderer({
      suppressMarkers: true,
      polylineOptions: {
        strokeColor: '#4285F4',
        strokeWeight: 4
      }
    });
    this.directionsRenderer.setMap(this.map);
  }

  requestLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.currentLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          
          this.map.setCenter(this.currentLocation);
          
          // Add current location marker
          new google.maps.Marker({
            position: this.currentLocation,
            map: this.map,
            title: 'Your Location',
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              scale: 8,
              fillColor: '#4285F4',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2
            }
          });

          // Update location text
          this.reverseGeocode(this.currentLocation);
        },
        (error) => {
          console.error('Error getting location:', error);
          // Use default NYC location
          this.currentLocation = { lat: 40.7128, lng: -74.0060 };
          this.map.setCenter(this.currentLocation);
        }
      );
    }
  }

  reverseGeocode(location) {
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ location: location }, (results, status) => {
      if (status === 'OK' && results[0]) {
        const address = results[0].formatted_address;
        document.querySelector('.current-location').textContent = address;
      }
    });
  }

  searchDestination(query) {
    if (!query) return;

    const service = new google.maps.places.PlacesService(this.map);
    const request = {
      query: query,
      fields: ['name', 'geometry', 'formatted_address']
    };

    service.textSearch(request, (results, status) => {
      if (status === google.maps.places.PlacesServiceStatus.OK && results[0]) {
        const place = results[0];
        const destination = place.geometry.location;

        // Add destination marker
        if (this.destinationMarker) {
          this.destinationMarker.setMap(null);
        }
        
        this.destinationMarker = new google.maps.Marker({
          position: destination,
          map: this.map,
          title: place.name,
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: '#EA4335',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2
          }
        });

        // Calculate and display route
        this.calculateRoute(this.currentLocation, destination);
        
        // Switch to booking step
        this.currentStep = 'booking';
        this.updateBottomPanel();
      }
    });
  }

  calculateRoute(origin, destination) {
    const request = {
      origin: origin,
      destination: destination,
      travelMode: google.maps.TravelMode.DRIVING
    };

    this.directionsService.route(request, (result, status) => {
      if (status === 'OK') {
        this.directionsRenderer.setDirections(result);
        
        // Fit map to show entire route
        const bounds = new google.maps.LatLngBounds();
        bounds.extend(origin);
        bounds.extend(destination);
        this.map.fitBounds(bounds);
      }
    });
  }

  simulateNearbyDrivers() {
    // Simulate nearby drivers
    const drivers = [
      { lat: 40.7138, lng: -74.0050, name: 'John D.', rating: 4.9, eta: 2 },
      { lat: 40.7118, lng: -74.0070, name: 'Sarah M.', rating: 4.8, eta: 3 },
      { lat: 40.7148, lng: -74.0040, name: 'Mike R.', rating: 4.7, eta: 5 }
    ];

    drivers.forEach(driver => {
      const marker = new google.maps.Marker({
        position: { lat: driver.lat, lng: driver.lng },
        map: this.map,
        title: `${driver.name} - ${driver.eta} min away`,
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" fill="#10b981"/>
              <text x="12" y="16" text-anchor="middle" fill="white" font-size="12" font-family="Arial">🚗</text>
            </svg>
          `),
          scaledSize: new google.maps.Size(24, 24)
        }
      });
      
      this.driverMarkers.push(marker);
    });
  }

  updateBottomPanel() {
    document.getElementById('bottomPanel').innerHTML = this.renderBottomContent();
    this.attachEventListeners();
  }

  bookRide() {
    // Simulate booking process
    this.currentStep = 'ride-active';
    document.getElementById('rideStatus').style.display = 'block';
    
    // Hide bottom panel
    document.getElementById('bottomPanel').style.display = 'none';
    
    // Simulate driver arriving
    setTimeout(() => {
      this.simulateDriverArrival();
    }, 3000);
  }

  simulateDriverArrival() {
    const statusContent = document.querySelector('.ride-progress');
    statusContent.innerHTML = `
      <div class="progress-step completed">
        <div class="step-icon">✅</div>
        <div class="step-text">Driver arrived</div>
        <div class="step-time">Waiting for you</div>
      </div>
    `;
  }
}

// CSS Styles
const styles = `
  .header {
    background: white;
    padding: 12px 16px;
    border-bottom: 1px solid #e2e8f0;
    position: relative;
    z-index: 100;
  }

  .location-bar {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .location-icon {
    font-size: 20px;
  }

  .location-text {
    flex: 1;
  }

  .current-location {
    font-size: 16px;
    font-weight: 600;
    color: #1e293b;
  }

  .location-subtext {
    font-size: 12px;
    color: #64748b;
  }

  .profile-btn {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
  }

  .map-container {
    height: 400px;
    width: 100%;
    position: relative;
  }

  .bottom-panel {
    position: fixed;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 100%;
    max-width: 375px;
    background: white;
    border-radius: 16px 16px 0 0;
    padding: 20px;
    box-shadow: 0 -4px 20px rgba(0,0,0,0.1);
    z-index: 200;
  }

  .location-setup h2 {
    font-size: 24px;
    font-weight: 700;
    margin-bottom: 16px;
    color: #1e293b;
  }

  .search-container {
    display: flex;
    gap: 8px;
    margin-bottom: 20px;
  }

  .destination-input {
    flex: 1;
    padding: 12px 16px;
    border: 2px solid #e2e8f0;
    border-radius: 12px;
    font-size: 16px;
    background: #f8fafc;
  }

  .destination-input:focus {
    outline: none;
    border-color: #3b82f6;
    background: white;
  }

  .search-btn {
    padding: 12px 16px;
    background: #3b82f6;
    color: white;
    border: none;
    border-radius: 12px;
    font-size: 16px;
    cursor: pointer;
  }

  .quick-actions {
    display: flex;
    gap: 12px;
  }

  .quick-action {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 16px 8px;
    background: #f8fafc;
    border-radius: 12px;
    cursor: pointer;
    transition: background 0.2s;
  }

  .quick-action:hover {
    background: #e2e8f0;
  }

  .action-icon {
    font-size: 24px;
    margin-bottom: 4px;
  }

  .action-text {
    font-size: 12px;
    font-weight: 500;
    color: #64748b;
  }

  .booking-panel {
    padding: 0;
  }

  .route-info {
    margin-bottom: 20px;
    padding: 16px;
    background: #f8fafc;
    border-radius: 12px;
  }

  .time-distance {
    display: flex;
    gap: 16px;
    font-size: 18px;
    font-weight: 600;
    color: #1e293b;
  }

  .ride-options {
    margin-bottom: 20px;
  }

  .ride-option {
    display: flex;
    align-items: center;
    padding: 16px;
    border: 2px solid #e2e8f0;
    border-radius: 12px;
    margin-bottom: 8px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .ride-option.selected {
    border-color: #3b82f6;
    background: #eff6ff;
  }

  .option-icon {
    font-size: 24px;
    margin-right: 12px;
  }

  .option-info {
    flex: 1;
  }

  .option-name {
    font-size: 16px;
    font-weight: 600;
    color: #1e293b;
  }

  .option-time {
    font-size: 12px;
    color: #64748b;
  }

  .option-price {
    font-size: 18px;
    font-weight: 700;
    color: #1e293b;
  }

  .booking-actions {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .payment-method {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    background: #f8fafc;
    border-radius: 8px;
    font-size: 14px;
  }

  .book-ride-btn {
    width: 100%;
    padding: 16px;
    background: #10b981;
    color: white;
    border: none;
    border-radius: 12px;
    font-size: 18px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s;
  }

  .book-ride-btn:hover {
    background: #059669;
  }

  .ride-status {
    position: fixed;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 100%;
    max-width: 375px;
    background: white;
    border-radius: 16px 16px 0 0;
    padding: 20px;
    box-shadow: 0 -4px 20px rgba(0,0,0,0.1);
    z-index: 300;
  }

  .driver-info {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 20px;
    padding-bottom: 20px;
    border-bottom: 1px solid #e2e8f0;
  }

  .driver-avatar {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: #3b82f6;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    color: white;
  }

  .driver-details {
    flex: 1;
  }

  .driver-name {
    font-size: 16px;
    font-weight: 600;
    color: #1e293b;
  }

  .driver-rating {
    font-size: 14px;
    color: #64748b;
  }

  .driver-license {
    font-size: 12px;
    color: #64748b;
  }

  .driver-actions {
    display: flex;
    gap: 8px;
  }

  .call-btn, .message-btn {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: 2px solid #e2e8f0;
    background: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    cursor: pointer;
  }

  .progress-step {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    background: #eff6ff;
    border-radius: 12px;
  }

  .progress-step.completed {
    background: #ecfdf5;
  }

  .step-icon {
    font-size: 20px;
  }

  .step-text {
    flex: 1;
    font-size: 16px;
    font-weight: 600;
    color: #1e293b;
  }

  .step-time {
    font-size: 14px;
    color: #64748b;
  }

  @media (max-width: 375px) {
    .bottom-panel, .ride-status {
      max-width: 100%;
      left: 0;
      transform: none;
    }
  }
`;

// Add styles to head
const styleSheet = document.createElement('style');
styleSheet.textContent = styles;
document.head.appendChild(styleSheet);

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new RiderApp();
});
