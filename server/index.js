
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { db, initializeDatabase } = require('./database');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*", 
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// JWT Secret (in production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Initialize database
initializeDatabase().catch(console.error);

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.sendStatus(401);
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone, userType } = req.body;
    
    // Check if user exists
    const existingUser = await db.getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create user
    const user = await db.createUser({
      email,
      password_hash: hashedPassword,
      first_name: firstName,
      last_name: lastName,
      phone,
      user_type: userType || 'rider'
    });

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, userType: user.user_type },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        userType: user.user_type
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user
    const user = await db.getUserByEmail(email);
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, userType: user.user_type },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        userType: user.user_type
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Ride Routes
app.post('/api/rides/request', authenticateToken, async (req, res) => {
  try {
    const { pickup, destination, rideType, scheduledTime, paymentMethodId } = req.body;
    
    // Calculate fare with surge pricing
    const estimatedFare = calculateFare(pickup.coordinates, destination.coordinates, rideType);
    
    const ride = await db.createRide({
      rider_id: req.user.userId,
      pickup_address: pickup.address,
      pickup_lat: pickup.coordinates.lat,
      pickup_lng: pickup.coordinates.lng,
      destination_address: destination.address,
      destination_lat: destination.coordinates.lat,
      destination_lng: destination.coordinates.lng,
      ride_type: rideType,
      scheduled_time: scheduledTime,
      estimated_fare: estimatedFare,
      payment_method_id: paymentMethodId
    });

    // Store ride request for matching algorithm
    activeRideRequests.set(ride.id, {
      id: ride.id,
      pickup: pickup.coordinates,
      destination: destination.coordinates,
      rideType,
      requestedAt: new Date(),
      riderId: req.user.userId
    });

    // Find best matching drivers
    const matchedDrivers = await findBestDriver({
      pickup: pickup.coordinates,
      destination: destination.coordinates,
      rideType
    });

    if (!matchedDrivers || matchedDrivers.length === 0) {
      return res.status(404).json({
        error: 'No drivers available',
        message: 'No drivers found in your area. Please try again in a few minutes.',
        estimatedFare
      });
    }

    // Send ride request to top 3 matched drivers in sequence
    let driverIndex = 0;
    let requestTimeout;
    
    const sendToNextDriver = () => {
      if (driverIndex >= matchedDrivers.length) {
        // No more drivers available
        activeRideRequests.delete(ride.id);
        io.to(`user-${req.user.userId}`).emit('no-drivers-available', {
          rideId: ride.id,
          message: 'No drivers accepted your ride request. Please try again.'
        });
        return;
      }
      
      const driver = matchedDrivers[driverIndex];
      const rideRequestData = {
        ...ride,
        estimatedFare,
        estimatedArrival: driver.estimatedArrival,
        rider: {
          id: req.user.userId,
          name: req.user.firstName || 'Rider'
        }
      };
      
      // Send request to driver
      io.to(`user-${driver.id}`).emit('new-ride-request', rideRequestData);
      
      // Set timeout for driver response (30 seconds)
      requestTimeout = setTimeout(() => {
        driverIndex++;
        sendToNextDriver();
      }, 30000);
      
      // Store timeout reference for potential cleanup
      activeRideRequests.get(ride.id).currentTimeout = requestTimeout;
      activeRideRequests.get(ride.id).currentDriverIndex = driverIndex;
    };

    // Start the driver matching sequence
    sendToNextDriver();

    res.status(201).json({
      message: 'Ride requested successfully',
      ride: { ...ride, estimatedFare },
      surgeInfo: estimatedFare.isSurgeActive ? {
        isActive: true,
        multiplier: estimatedFare.surgeMultiplier,
        reason: 'High demand in your area'
      } : null,
      estimatedDrivers: matchedDrivers.length
    });
  } catch (error) {
    console.error('Ride request error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/rides/history', authenticateToken, (req, res) => {
  try {
    const userRides = database.rides.filter(ride => 
      ride.riderId === req.user.userId || 
      (ride.driver && ride.driver.id === req.user.userId)
    );
    
    res.json({ rides: userRides });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.put('/api/rides/:rideId/accept', authenticateToken, (req, res) => {
  try {
    const { rideId } = req.params;
    const ride = database.rides.find(r => r.id === rideId);
    
    if (!ride) {
      return res.status(404).json({ error: 'Ride not found' });
    }

    if (ride.status !== 'requested') {
      return res.status(400).json({ error: 'Ride already accepted or completed' });
    }

    // Find driver info
    const driver = database.users.find(u => u.id === req.user.userId);
    
    ride.status = 'accepted';
    ride.driver = {
      id: driver.id,
      name: `${driver.firstName} ${driver.lastName}`,
      phone: driver.phone,
      vehicle: driver.profile.vehicle || { model: 'Unknown', license: 'ABC123' }
    };
    ride.acceptedAt = new Date();

    // Notify rider
    io.emit('ride-accepted', ride);

    res.json({
      message: 'Ride accepted successfully',
      ride
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Driver location updates
app.post('/api/drivers/location', authenticateToken, (req, res) => {
  try {
    const { latitude, longitude, heading } = req.body;
    
    // Update driver location in real-time
    io.emit('driver-location-update', {
      driverId: req.user.userId,
      location: { lat: latitude, lng: longitude },
      heading,
      timestamp: new Date()
    });

    res.json({ message: 'Location updated' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

const paymentService = require('./payments');

// Payment Routes
app.post('/api/payments/setup-intent', authenticateToken, async (req, res) => {
  try {
    const user = await db.getUserById(req.user.userId);
    let customerId = user.stripe_customer_id;

    // Create Stripe customer if doesn't exist
    if (!customerId) {
      const customer = await paymentService.createCustomer(
        user.email,
        `${user.first_name} ${user.last_name}`,
        user.phone
      );
      customerId = customer.id;
      
      // Save customer ID to user record
      await db.query(
        'UPDATE users SET stripe_customer_id = $1 WHERE id = $2',
        [customerId, req.user.userId]
      );
    }

    const setupIntent = await paymentService.createSetupIntent(customerId);

    res.json({
      clientSecret: setupIntent.client_secret,
      customerId
    });
  } catch (error) {
    console.error('Setup intent error:', error);
    res.status(500).json({ error: 'Failed to create setup intent' });
  }
});

app.post('/api/payments/methods', authenticateToken, async (req, res) => {
  try {
    const { paymentMethodId } = req.body;
    const user = await db.getUserById(req.user.userId);
    
    if (!user.stripe_customer_id) {
      return res.status(400).json({ error: 'Customer not found' });
    }

    const paymentMethod = await paymentService.attachPaymentMethod(
      paymentMethodId,
      user.stripe_customer_id
    );

    // Save payment method to database
    await db.query(
      `INSERT INTO payment_methods (user_id, stripe_pm_id, type, last4, exp_month, exp_year, brand) 
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        req.user.userId,
        paymentMethod.id,
        paymentMethod.type,
        paymentMethod.card.last4,
        paymentMethod.card.exp_month,
        paymentMethod.card.exp_year,
        paymentMethod.card.brand
      ]
    );

    res.status(201).json({
      message: 'Payment method added successfully',
      paymentMethod: {
        id: paymentMethod.id,
        type: paymentMethod.type,
        brand: paymentMethod.card.brand,
        last4: paymentMethod.card.last4,
        exp_month: paymentMethod.card.exp_month,
        exp_year: paymentMethod.card.exp_year
      }
    });
  } catch (error) {
    console.error('Add payment method error:', error);
    res.status(500).json({ error: 'Failed to add payment method' });
  }
});

app.get('/api/payments/methods', authenticateToken, async (req, res) => {
  try {
    const user = await db.getUserById(req.user.userId);
    
    if (!user.stripe_customer_id) {
      return res.json({ paymentMethods: [] });
    }

    const paymentMethods = await paymentService.getCustomerPaymentMethods(user.stripe_customer_id);

    res.json({ paymentMethods });
  } catch (error) {
    console.error('Get payment methods error:', error);
    res.status(500).json({ error: 'Failed to get payment methods' });
  }
});

app.post('/api/payments/process-ride', authenticateToken, async (req, res) => {
  try {
    const { rideId, paymentMethodId, amount } = req.body;
    
    const user = await db.getUserById(req.user.userId);
    const ride = await db.query('SELECT * FROM rides WHERE id = $1', [rideId]);
    
    if (!ride.rows[0]) {
      return res.status(404).json({ error: 'Ride not found' });
    }

    const rideData = ride.rows[0];
    
    const paymentResult = await paymentService.processRidePayment(
      rideId,
      paymentMethodId,
      amount,
      user.stripe_customer_id,
      rideData.driver_id
    );

    res.json({
      message: 'Payment processed successfully',
      paymentIntentId: paymentResult.paymentIntent.id,
      driverEarnings: paymentResult.driverEarnings,
      platformFee: paymentResult.platformFee
    });
  } catch (error) {
    console.error('Process payment error:', error);
    res.status(500).json({ error: 'Payment processing failed' });
  }
});

app.post('/api/payments/tip', authenticateToken, async (req, res) => {
  try {
    const { rideId, paymentMethodId, tipAmount } = req.body;
    
    const user = await db.getUserById(req.user.userId);
    const ride = await db.query('SELECT * FROM rides WHERE id = $1', [rideId]);
    const rideData = ride.rows[0];

    if (!rideData) {
      return res.status(404).json({ error: 'Ride not found' });
    }

    const tipResult = await paymentService.processTip(
      rideId,
      rideData.driver_id,
      user.stripe_customer_id,
      paymentMethodId,
      tipAmount
    );

    // Update ride with tip amount
    await db.query(
      'UPDATE rides SET tip_amount = $1 WHERE id = $2',
      [tipAmount, rideId]
    );

    res.json({
      message: 'Tip processed successfully',
      paymentIntentId: tipResult.paymentIntent.id
    });
  } catch (error) {
    console.error('Process tip error:', error);
    res.status(500).json({ error: 'Tip processing failed' });
  }
});

app.post('/api/payments/refund', authenticateToken, async (req, res) => {
  try {
    const { rideId, reason, amount } = req.body;
    
    // Get ride payment info
    const ride = await db.query('SELECT * FROM rides WHERE id = $1', [rideId]);
    const rideData = ride.rows[0];

    if (!rideData || !rideData.payment_intent_id) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    const refund = await paymentService.processRefund(
      rideData.payment_intent_id,
      amount,
      reason
    );

    // Update ride status
    await db.updateRideStatus(rideId, 'refunded', {
      refund_id: refund.id,
      refund_amount: refund.amount / 100, // Convert back to dollars
      refund_reason: reason
    });

    res.json({
      message: 'Refund processed successfully',
      refundId: refund.id,
      amount: refund.amount / 100
    });
  } catch (error) {
    console.error('Process refund error:', error);
    res.status(500).json({ error: 'Refund processing failed' });
  }
});

// Stripe webhook endpoint
app.post('/api/payments/webhook', express.raw({type: 'application/json'}), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.log(`Webhook signature verification failed.`, err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    await paymentService.handleWebhook(event);
    res.json({received: true});
  } catch (error) {
    console.error('Webhook handling failed:', error);
    res.status(500).json({error: 'Webhook processing failed'});
  }
});

// Driver-Rider Matching Algorithm
const activeRideRequests = new Map(); // Store active ride requests
const driverAvailability = new Map(); // Track driver availability in real-time

// Calculate distance between two points using Haversine formula
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distance in kilometers
}

// Calculate surge pricing based on demand and supply
function calculateSurgeMultiplier(pickupLat, pickupLng) {
  const hour = new Date().getHours();
  const dayOfWeek = new Date().getDay();
  
  let baseMultiplier = 1.0;
  
  // Peak hours surge (7-9 AM, 5-8 PM)
  if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 20)) {
    baseMultiplier += 0.3;
  }
  
  // Weekend nights (Friday/Saturday 10 PM - 3 AM)
  if ((dayOfWeek === 5 || dayOfWeek === 6) && (hour >= 22 || hour <= 3)) {
    baseMultiplier += 0.5;
  }
  
  // Bad weather surge (mock - in production, integrate with weather API)
  const weatherMultiplier = Math.random() > 0.8 ? 0.2 : 0;
  baseMultiplier += weatherMultiplier;
  
  // Area-based surge (mock high-demand areas)
  const highDemandAreas = [
    { lat: 36.3729, lng: -94.2088, radius: 2 }, // Downtown Bentonville
    { lat: 36.3818, lng: -94.2087, radius: 1.5 } // Crystal Bridges area
  ];
  
  for (const area of highDemandAreas) {
    const distance = calculateDistance(pickupLat, pickupLng, area.lat, area.lng);
    if (distance <= area.radius) {
      baseMultiplier += 0.25;
      break;
    }
  }
  
  // Supply-demand ratio (mock calculation)
  const nearbyRequests = Array.from(activeRideRequests.values())
    .filter(req => calculateDistance(pickupLat, pickupLng, req.pickup.lat, req.pickup.lng) <= 5).length;
  const availableDrivers = Array.from(driverAvailability.values())
    .filter(driver => driver.isAvailable && 
      calculateDistance(pickupLat, pickupLng, driver.lat, driver.lng) <= 5).length;
  
  if (nearbyRequests > availableDrivers && availableDrivers > 0) {
    baseMultiplier += (nearbyRequests / availableDrivers) * 0.1;
  }
  
  return Math.min(baseMultiplier, 3.0); // Cap at 3x surge
}

// Enhanced fare calculation with surge pricing
function calculateFare(pickup, destination, rideType) {
  const baseFare = {
    economy: 3.00,
    standard: 4.50,
    xl: 6.00,
    premium: 8.00
  };

  const perMile = {
    economy: 1.20,
    standard: 1.50,
    xl: 2.00,
    premium: 2.50
  };

  // Calculate actual distance between pickup and destination
  const estimatedDistance = calculateDistance(pickup.lat, pickup.lng, destination.lat, destination.lng);
  const distanceInMiles = estimatedDistance * 0.621371; // Convert km to miles
  
  // Calculate surge multiplier
  const surgeMultiplier = calculateSurgeMultiplier(pickup.lat, pickup.lng);
  
  // Base calculations
  const baseFareAmount = baseFare[rideType];
  const distanceFare = distanceInMiles * perMile[rideType];
  const subtotal = baseFareAmount + distanceFare;
  const surgeAmount = subtotal * (surgeMultiplier - 1);
  const total = subtotal * surgeMultiplier;
  
  // Estimated time (assuming 25 mph average speed + pickup time)
  const estimatedTravelTime = Math.max(5, Math.round(distanceInMiles / 25 * 60)); // minutes
  const estimatedPickupTime = Math.random() * 10 + 2; // 2-12 minutes
  const totalEstimatedTime = Math.round(estimatedTravelTime + estimatedPickupTime);
  
  return {
    baseFare: baseFareAmount,
    distanceFare,
    estimatedDistance: distanceInMiles,
    estimatedTravelTime,
    estimatedPickupTime,
    totalEstimatedTime,
    surgeMultiplier,
    surgeAmount,
    subtotal,
    total: Number(total.toFixed(2)),
    isSurgeActive: surgeMultiplier > 1.0
  };
}

// Smart driver matching algorithm
async function findBestDriver(rideRequest) {
  const { pickup } = rideRequest;
  const maxSearchRadius = 15; // km
  
  try {
    // Get nearby available drivers from database
    const nearbyDrivers = await db.getNearbyDrivers(pickup.lat, pickup.lng, maxSearchRadius);
    
    if (nearbyDrivers.length === 0) {
      return null;
    }
    
    // Score each driver based on multiple factors
    const scoredDrivers = nearbyDrivers.map(driver => {
      const distance = calculateDistance(pickup.lat, pickup.lng, driver.latitude, driver.longitude);
      const driverData = driverAvailability.get(driver.id) || {
        isAvailable: true,
        acceptanceRate: 0.85,
        avgRating: driver.rating || 4.5,
        completedTrips: 100
      };
      
      let score = 0;
      
      // Distance factor (closer is better) - 40% weight
      score += (maxSearchRadius - distance) / maxSearchRadius * 40;
      
      // Driver rating - 25% weight  
      score += (driverData.avgRating / 5.0) * 25;
      
      // Acceptance rate - 20% weight
      score += driverData.acceptanceRate * 20;
      
      // Experience (completed trips) - 10% weight
      score += Math.min(driverData.completedTrips / 1000, 1) * 10;
      
      // Recent activity bonus - 5% weight
      const lastSeen = driverData.lastLocationUpdate || new Date();
      const timeSinceUpdate = (Date.now() - new Date(lastSeen).getTime()) / 1000 / 60; // minutes
      score += timeSinceUpdate < 5 ? 5 : 0;
      
      return {
        ...driver,
        distance,
        score,
        estimatedArrival: Math.round(distance / 0.5 + 2) // assuming 30 km/h avg speed + buffer
      };
    });
    
    // Sort by score (highest first)
    scoredDrivers.sort((a, b) => b.score - a.score);
    
    // Return top 3 candidates
    return scoredDrivers.slice(0, 3);
  } catch (error) {
    console.error('Error finding drivers:', error);
    return null;
  }
}

// Update driver availability
function updateDriverAvailability(driverId, data) {
  const existing = driverAvailability.get(driverId) || {};
  driverAvailability.set(driverId, {
    ...existing,
    ...data,
    lastLocationUpdate: new Date()
  });
}

// Real-time WebSocket handling
io.on('connection', (socket) => {
  console.log('🔗 User connected:', socket.id);

  // User joins their personal room
  socket.on('join-room', async (data) => {
    const { userId, userType } = data;
    socket.userId = userId;
    socket.userType = userType;
    socket.join(`user-${userId}`);
    
    if (userType === 'driver') {
      socket.join('drivers');
      console.log(`🚗 Driver ${userId} joined and available for rides`);
    } else {
      console.log(`👤 Rider ${userId} connected`);
    }
  });

  // Real-time driver location updates
  socket.on('driver-location', async (data) => {
    try {
      const { latitude, longitude, heading, speed, isAvailable } = data;
      
      // Update driver location in database
      await db.updateDriverLocation(socket.userId, {
        latitude,
        longitude,
        heading,
        speed,
        is_available: isAvailable
      });

      // Broadcast to riders tracking this driver
      socket.broadcast.emit('driver-location-update', {
        driverId: socket.userId,
        location: { lat: latitude, lng: longitude },
        heading,
        speed,
        timestamp: new Date()
      });
      
    } catch (error) {
      console.error('Driver location update error:', error);
    }
  });

  // In-ride messaging
  socket.on('message', async (data) => {
    try {
      const { rideId, recipientId, text } = data;
      
      // Save message to database
      const result = await db.query(
        'INSERT INTO messages (ride_id, sender_id, recipient_id, message_text) VALUES ($1, $2, $3, $4) RETURNING *',
        [rideId, socket.userId, recipientId, text]
      );
      
      const message = result.rows[0];
      
      // Send to recipient
      io.to(`user-${recipientId}`).emit('new-message', {
        id: message.id,
        rideId,
        senderId: socket.userId,
        senderName: 'Driver', // In real app, get from user data
        recipientId,
        text,
        timestamp: message.sent_at
      });
      
    } catch (error) {
      console.error('Message send error:', error);
    }
  });

  // Driver accepts ride
  socket.on('accept-ride', async (data) => {
    try {
      const { rideId } = data;
      const rideRequest = activeRideRequests.get(rideId);
      
      if (!rideRequest) {
        socket.emit('ride-already-taken', { rideId });
        return;
      }
      
      // Clear any pending timeouts
      if (rideRequest.currentTimeout) {
        clearTimeout(rideRequest.currentTimeout);
      }
      
      // Update ride status
      const updatedRide = await db.updateRideStatus(rideId, 'accepted', {
        driver_id: socket.userId,
        accepted_at: new Date()
      });
      
      const driver = await db.getUserById(socket.userId);
      
      // Update driver availability
      updateDriverAvailability(socket.userId, {
        isAvailable: false,
        currentRideId: rideId,
        acceptanceRate: (driverAvailability.get(socket.userId)?.acceptanceRate || 0.85) + 0.01
      });
      
      // Remove ride request from active requests
      activeRideRequests.delete(rideId);
      
      // Notify rider
      const riderId = updatedRide.rider_id;
      io.to(`user-${riderId}`).emit('ride-accepted', {
        ride: updatedRide,
        driver: {
          id: driver.id,
          name: `${driver.first_name} ${driver.last_name}`,
          rating: driver.rating,
          phone: driver.phone,
          vehicle: {
            model: 'Toyota Camry', // In production, fetch from driver profile
            color: 'Blue',
            plate: 'ABC-123'
          },
          location: driverAvailability.get(socket.userId)
        }
      });
      
      // Notify driver of successful acceptance
      socket.emit('ride-acceptance-confirmed', {
        rideId,
        rider: {
          name: 'Rider Name', // In production, fetch from rider profile
          rating: 4.8,
          phone: '+1234567890'
        }
      });
      
    } catch (error) {
      console.error('Accept ride error:', error);
      socket.emit('ride-acceptance-failed', { rideId, error: 'Failed to accept ride' });
    }
  });
  
  // Driver declines ride
  socket.on('decline-ride', async (data) => {
    try {
      const { rideId } = data;
      const rideRequest = activeRideRequests.get(rideId);
      
      if (!rideRequest) {
        return;
      }
      
      // Update driver's acceptance rate (slight penalty)
      const currentData = driverAvailability.get(socket.userId) || {};
      updateDriverAvailability(socket.userId, {
        ...currentData,
        acceptanceRate: Math.max(0.1, (currentData.acceptanceRate || 0.85) - 0.02)
      });
      
      // Move to next driver in the queue
      if (rideRequest.currentTimeout) {
        clearTimeout(rideRequest.currentTimeout);
      }
      
      rideRequest.currentDriverIndex = (rideRequest.currentDriverIndex || 0) + 1;
      
      // Continue with next driver (this logic would be implemented in the main matching flow)
      
    } catch (error) {
      console.error('Decline ride error:', error);
    }
  });

  // Trip status updates
  socket.on('trip-status', async (data) => {
    try {
      const { rideId, status } = data;
      const updateFields = {};
      
      if (status === 'arrived') {
        updateFields.status = 'driver_arrived';
      } else if (status === 'started') {
        updateFields.status = 'in_progress';
        updateFields.started_at = new Date();
      } else if (status === 'completed') {
        updateFields.status = 'completed';
        updateFields.completed_at = new Date();
      }
      
      const updatedRide = await db.updateRideStatus(rideId, updateFields.status, updateFields);
      
      // Notify all parties
      io.to(`user-${updatedRide.rider_id}`).emit('trip-status-update', {
        rideId,
        status: updateFields.status,
        ride: updatedRide
      });
      
      if (updatedRide.driver_id) {
        io.to(`user-${updatedRide.driver_id}`).emit('trip-status-update', {
          rideId,
          status: updateFields.status,
          ride: updatedRide
        });
      }
      
    } catch (error) {
      console.error('Trip status update error:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('📴 User disconnected:', socket.id);
    
    // If driver disconnects, mark as unavailable
    if (socket.userType === 'driver' && socket.userId) {
      db.updateDriverLocation(socket.userId, {
        latitude: 0,
        longitude: 0, 
        heading: 0,
        speed: 0,
        is_available: false
      }).catch(console.error);
    }
  });
});

// Driver Earnings Routes
app.get('/api/driver/earnings', authenticateToken, async (req, res) => {
  try {
    const { period = 'week' } = req.query;
    const driverId = req.user.userId;
    
    const summary = await db.getDriverEarningsSummary(driverId, period);
    const payoutBalance = await db.getAvailableBalance(driverId);
    
    res.json({
      summary,
      availableBalance: payoutBalance.availableBalance,
      totalEarnings: payoutBalance.totalEarnings,
      totalPayouts: payoutBalance.totalPayouts
    });
  } catch (error) {
    console.error('Get earnings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/driver/earnings/detailed', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const driverId = req.user.userId;
    
    const earnings = await db.getDriverEarnings(
      driverId,
      startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      endDate || new Date()
    );
    
    res.json({ earnings });
  } catch (error) {
    console.error('Get detailed earnings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Payout Routes
app.post('/api/driver/payouts', authenticateToken, async (req, res) => {
  try {
    const { amount, payoutMethodId } = req.body;
    const driverId = req.user.userId;
    
    // Check available balance
    const balance = await db.getAvailableBalance(driverId);
    if (amount > balance.availableBalance) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }
    
    // Calculate fees (example: $0.50 for instant payout)
    const fee = 0.50;
    const netAmount = amount - fee;
    
    const payout = await db.createPayout({
      driver_id: driverId,
      amount,
      fee,
      net_amount: netAmount,
      payout_method_id: payoutMethodId
    });
    
    // In real implementation, integrate with payment processor
    // For demo, mark as completed after 2 seconds
    setTimeout(async () => {
      await db.query(
        'UPDATE driver_payouts SET status = $1, completed_at = CURRENT_TIMESTAMP WHERE id = $2',
        ['completed', payout.id]
      );
    }, 2000);
    
    res.status(201).json({
      message: 'Payout initiated successfully',
      payout
    });
  } catch (error) {
    console.error('Create payout error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/driver/payouts', authenticateToken, async (req, res) => {
  try {
    const driverId = req.user.userId;
    const payouts = await db.getDriverPayouts(driverId);
    
    res.json({ payouts });
  } catch (error) {
    console.error('Get payouts error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Payout Methods Routes
app.post('/api/driver/payout-methods', authenticateToken, async (req, res) => {
  try {
    const { methodType, accountName, accountNumber, routingNumber } = req.body;
    const driverId = req.user.userId;
    
    // Mask sensitive information
    const accountNumberMasked = '****' + accountNumber.slice(-4);
    const routingNumberMasked = '****' + routingNumber.slice(-4);
    
    const method = await db.addPayoutMethod({
      driver_id: driverId,
      method_type: methodType,
      account_name: accountName,
      account_number_masked: accountNumberMasked,
      routing_number_masked: routingNumberMasked,
      external_account_id: `ext_${Date.now()}`
    });
    
    res.status(201).json({
      message: 'Payout method added successfully',
      method
    });
  } catch (error) {
    console.error('Add payout method error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/driver/payout-methods', authenticateToken, async (req, res) => {
  try {
    const driverId = req.user.userId;
    const methods = await db.getDriverPayoutMethods(driverId);
    
    res.json({ methods });
  } catch (error) {
    console.error('Get payout methods error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Tax Documents Routes
app.get('/api/driver/tax-documents', authenticateToken, async (req, res) => {
  try {
    const driverId = req.user.userId;
    
    // Mock tax document data
    const documents = [
      {
        id: 'tax_2024',
        tax_year: 2024,
        document_type: '1099-NEC',
        total_earnings: 48010.00,
        total_fees: 12002.50,
        net_earnings: 36007.50,
        is_available: false,
        generated_at: null
      },
      {
        id: 'tax_2023',
        tax_year: 2023,
        document_type: '1099-NEC',
        total_earnings: 42500.00,
        total_fees: 10625.00,
        net_earnings: 31875.00,
        is_available: true,
        generated_at: '2024-01-31'
      }
    ];
    
    res.json({ documents });
  } catch (error) {
    console.error('Get tax documents error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://0.0.0.0:${PORT}`);
  console.log(`📱 WebSocket server ready for real-time connections`);
  console.log(`🔗 API endpoints available at /api/*`);
});
