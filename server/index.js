
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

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
const JWT_SECRET = 'your-secret-key-change-in-production';

// In-memory database (replace with real database in production)
const database = {
  users: [],
  drivers: [],
  rides: [],
  payments: []
};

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
    const existingUser = database.users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create user
    const user = {
      id: uuidv4(),
      email,
      password: hashedPassword,
      firstName,
      lastName,
      phone,
      userType: userType || 'rider',
      createdAt: new Date(),
      isVerified: false,
      profile: {
        rating: 5.0,
        totalRides: 0,
        preferences: {},
        paymentMethods: []
      }
    };

    database.users.push(user);

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, userType: user.userType },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        userType: user.userType
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user
    const user = database.users.find(u => u.email === email);
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, userType: user.userType },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        userType: user.userType
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Ride Routes
app.post('/api/rides/request', authenticateToken, (req, res) => {
  try {
    const { pickup, destination, rideType, scheduledTime } = req.body;
    
    const ride = {
      id: uuidv4(),
      riderId: req.user.userId,
      pickup,
      destination,
      rideType,
      status: 'requested',
      scheduledTime: scheduledTime || null,
      requestedAt: new Date(),
      estimatedFare: calculateFare(pickup, destination, rideType),
      driver: null
    };

    database.rides.push(ride);

    // Emit to all available drivers
    io.emit('new-ride-request', ride);

    res.status(201).json({
      message: 'Ride requested successfully',
      ride
    });
  } catch (error) {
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

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-room', (data) => {
    const { userId, userType } = data;
    socket.join(`user-${userId}`);
    
    if (userType === 'driver') {
      socket.join('drivers');
    }
    
    console.log(`${userType} ${userId} joined room`);
  });

  socket.on('driver-location', (data) => {
    // Broadcast driver location to riders who need it
    socket.broadcast.emit('driver-location-update', data);
  });

  socket.on('message', (data) => {
    // Handle in-ride messaging
    io.to(`user-${data.recipientId}`).emit('new-message', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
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
