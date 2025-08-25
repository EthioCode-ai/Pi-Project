
const { Pool } = require('pg');

// Database connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Database schema initialization
const initializeDatabase = async () => {
  const client = await pool.connect();
  
  try {
    // Users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        user_type VARCHAR(20) DEFAULT 'rider',
        is_verified BOOLEAN DEFAULT false,
        rating DECIMAL(3,2) DEFAULT 5.0,
        total_rides INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Rides table
    await client.query(`
      CREATE TABLE IF NOT EXISTS rides (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        rider_id UUID REFERENCES users(id),
        driver_id UUID REFERENCES users(id),
        pickup_address TEXT NOT NULL,
        pickup_lat DECIMAL(10,8) NOT NULL,
        pickup_lng DECIMAL(11,8) NOT NULL,
        destination_address TEXT NOT NULL,
        destination_lat DECIMAL(10,8) NOT NULL,
        destination_lng DECIMAL(11,8) NOT NULL,
        ride_type VARCHAR(20) NOT NULL,
        status VARCHAR(20) DEFAULT 'requested',
        scheduled_time TIMESTAMP,
        requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        accepted_at TIMESTAMP,
        started_at TIMESTAMP,
        completed_at TIMESTAMP,
        cancelled_at TIMESTAMP,
        estimated_fare JSONB,
        final_fare DECIMAL(10,2),
        tip_amount DECIMAL(10,2) DEFAULT 0,
        payment_method_id VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Payment methods table
    await client.query(`
      CREATE TABLE IF NOT EXISTS payment_methods (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id),
        type VARCHAR(20) NOT NULL,
        last4 VARCHAR(4),
        expiry_date VARCHAR(7),
        cardholder_name VARCHAR(100),
        is_default BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Driver locations table (for real-time tracking)
    await client.query(`
      CREATE TABLE IF NOT EXISTS driver_locations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        driver_id UUID REFERENCES users(id),
        latitude DECIMAL(10,8) NOT NULL,
        longitude DECIMAL(11,8) NOT NULL,
        heading DECIMAL(6,3),
        speed DECIMAL(5,2),
        is_available BOOLEAN DEFAULT true,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Messages table
    await client.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        ride_id UUID REFERENCES rides(id),
        sender_id UUID REFERENCES users(id),
        recipient_id UUID REFERENCES users(id),
        message_text TEXT NOT NULL,
        sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        read_at TIMESTAMP
      );
    `);

    console.log('✅ Database schema initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Database query helpers
const db = {
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect(),
  
  // User operations
  async createUser(userData) {
    const { email, password_hash, first_name, last_name, phone, user_type } = userData;
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, phone, user_type) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [email, password_hash, first_name, last_name, phone, user_type]
    );
    return result.rows[0];
  },

  async getUserByEmail(email) {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows[0];
  },

  async getUserById(id) {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    return result.rows[0];
  },

  // Ride operations
  async createRide(rideData) {
    const {
      rider_id, pickup_address, pickup_lat, pickup_lng,
      destination_address, destination_lat, destination_lng,
      ride_type, scheduled_time, estimated_fare, payment_method_id
    } = rideData;
    
    const result = await pool.query(
      `INSERT INTO rides (rider_id, pickup_address, pickup_lat, pickup_lng, 
       destination_address, destination_lat, destination_lng, ride_type, 
       scheduled_time, estimated_fare, payment_method_id) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
      [rider_id, pickup_address, pickup_lat, pickup_lng, destination_address, 
       destination_lat, destination_lng, ride_type, scheduled_time, 
       JSON.stringify(estimated_fare), payment_method_id]
    );
    return result.rows[0];
  },

  async updateRideStatus(rideId, status, additionalData = {}) {
    const fields = ['status = $2'];
    const values = [rideId, status];
    let paramIndex = 3;

    Object.entries(additionalData).forEach(([key, value]) => {
      fields.push(`${key} = $${paramIndex}`);
      values.push(value);
      paramIndex++;
    });

    const result = await pool.query(
      `UPDATE rides SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1 RETURNING *`,
      values
    );
    return result.rows[0];
  },

  async getRidesByUser(userId) {
    const result = await pool.query(
      `SELECT * FROM rides WHERE rider_id = $1 OR driver_id = $1 
       ORDER BY created_at DESC`,
      [userId]
    );
    return result.rows;
  },

  // Driver location operations
  async updateDriverLocation(driverId, locationData) {
    const { latitude, longitude, heading, speed, is_available } = locationData;
    
    const result = await pool.query(
      `INSERT INTO driver_locations (driver_id, latitude, longitude, heading, speed, is_available)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (driver_id) 
       DO UPDATE SET latitude = $2, longitude = $3, heading = $4, speed = $5, 
                     is_available = $6, updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [driverId, latitude, longitude, heading, speed, is_available]
    );
    return result.rows[0];
  },

  async getNearbyDrivers(lat, lng, radiusKm = 10) {
    const result = await pool.query(`
      SELECT u.id, u.first_name, u.last_name, u.rating, dl.latitude, dl.longitude, dl.heading, dl.speed,
             (6371 * acos(cos(radians($1)) * cos(radians(dl.latitude)) * cos(radians(dl.longitude) - radians($2)) + sin(radians($1)) * sin(radians(dl.latitude)))) AS distance
      FROM users u
      JOIN driver_locations dl ON u.id = dl.driver_id
      WHERE u.user_type = 'driver' AND dl.is_available = true
      AND (6371 * acos(cos(radians($1)) * cos(radians(dl.latitude)) * cos(radians(dl.longitude) - radians($2)) + sin(radians($1)) * sin(radians(dl.latitude)))) < $3
      ORDER BY distance
      LIMIT 20
    `, [lat, lng, radiusKm]);
    return result.rows;
  }
};

module.exports = { pool, db, initializeDatabase };
