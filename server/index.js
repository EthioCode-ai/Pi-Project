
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

    // Find nearby drivers
    const nearbyDrivers = await db.getNearbyDrivers(
      pickup.coordinates.lat, 
      pickup.coordinates.lng, 
      10 // 10km radius
    );

    // Emit to nearby drivers
    nearbyDrivers.forEach(driver => {
      io.to(`user-${driver.id}`).emit('new-ride-request', { ...ride, estimatedFare });
    });

    // Simulate finding a driver for demo
    if (nearbyDrivers.length > 0) {
      const selectedDriver = nearbyDrivers[0];
      setTimeout(async () => {
        const updatedRide = await db.updateRideStatus(ride.id, 'accepted', {
          driver_id: selectedDriver.id,
          accepted_at: new Date()
        });
        
        io.to(`user-${req.user.userId}`).emit('driver_found', {
          ride: updatedRide,
          driver: {
            id: selectedDriver.id,
            name: `${selectedDriver.first_name} ${selectedDriver.last_name}`,
            rating: selectedDriver.rating,
            location: { lat: selectedDriver.latitude, lng: selectedDriver.longitude },
            vehicle: { model: 'Toyota Camry', color: 'Blue', plate: 'ABC-123' }
          }
        });
      }, 2000);
    }

    res.status(201).json({
      message: 'Ride requested successfully',
      ride: { ...ride, estimatedFare }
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

// Payment Routes
app.post('/api/payments/methods', authenticateToken, (req, res) => {
  try {
    const { type, cardNumber, expiryDate, cvv, cardholderName } = req.body;
    
    const paymentMethod = {
      id: uuidv4(),
      userId: req.user.userId,
      type,
      last4: cardNumber.slice(-4),
      expiryDate,
      cardholderName,
      isDefault: false,
      createdAt: new Date()
    };

    database.payments.push(paymentMethod);

    res.status(201).json({
      message: 'Payment method added successfully',
      paymentMethod: {
        id: paymentMethod.id,
        type: paymentMethod.type,
        last4: paymentMethod.last4,
        expiryDate: paymentMethod.expiryDate
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Utility functions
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

  // Mock distance calculation (replace with actual distance calculation)
  const estimatedDistance = Math.random() * 10 + 1; // 1-11 miles
  const total = baseFare[rideType] + (estimatedDistance * perMile[rideType]);
  
  return {
    baseFare: baseFare[rideType],
    distanceFare: estimatedDistance * perMile[rideType],
    estimatedDistance,
    total: Number(total.toFixed(2))
  };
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
      
      const updatedRide = await db.updateRideStatus(rideId, 'accepted', {
        driver_id: socket.userId,
        accepted_at: new Date()
      });
      
      const driver = await db.getUserById(socket.userId);
      
      // Notify rider
      const riderId = updatedRide.rider_id;
      io.to(`user-${riderId}`).emit('ride-accepted', {
        ride: updatedRide,
        driver: {
          id: driver.id,
          name: `${driver.first_name} ${driver.last_name}`,
          rating: driver.rating,
          phone: driver.phone
        }
      });
      
    } catch (error) {
      console.error('Accept ride error:', error);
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

// Error handling middleware
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📱 WebSocket server ready for real-time connections`);
});
