const { Pool } = require('pg');
const { v4: uuidv4 } = require('uuid'); // Ensure uuid is imported

// Database connection pool with Replit PostgreSQL integration
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000, // Increased timeout
  acquireTimeoutMillis: 10000,
  createTimeoutMillis: 10000,
  destroyTimeoutMillis: 5000,
  reapIntervalMillis: 1000,
  createRetryIntervalMillis: 2000,
});

// Function to create tables
async function createTables() {
  let client;
  try {
    client = await pool.connect();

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

    // Add stripe_customer_id to users table
    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS stripe_customer_id VARCHAR(255);
    `);

    // Payment methods table
    await client.query(`
      CREATE TABLE IF NOT EXISTS payment_methods (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id),
        stripe_pm_id VARCHAR(255) NOT NULL,
        type VARCHAR(20) NOT NULL,
        brand VARCHAR(20),
        last4 VARCHAR(4),
        exp_month INTEGER,
        exp_year INTEGER,
        is_default BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Payment transactions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS payment_transactions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        ride_id UUID REFERENCES rides(id),
        stripe_payment_intent_id VARCHAR(255) NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        currency VARCHAR(3) DEFAULT 'usd',
        status VARCHAR(50) NOT NULL,
        transaction_type VARCHAR(20) NOT NULL, -- 'fare', 'tip', 'refund'
        stripe_fee DECIMAL(10,2),
        net_amount DECIMAL(10,2),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Plaid accounts table for bank verification
    await client.query(`
      CREATE TABLE IF NOT EXISTS plaid_accounts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id),
        access_token TEXT NOT NULL,
        item_id VARCHAR(255) NOT NULL,
        institution_id VARCHAR(255) NOT NULL,
        institution_name VARCHAR(255) NOT NULL,
        account_metadata JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Refunds table
    await client.query(`
      CREATE TABLE IF NOT EXISTS refunds (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        ride_id UUID REFERENCES rides(id),
        payment_transaction_id UUID REFERENCES payment_transactions(id),
        stripe_refund_id VARCHAR(255) NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        reason VARCHAR(100),
        status VARCHAR(50) NOT NULL,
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

    // Driver earnings table
    await client.query(`
      CREATE TABLE IF NOT EXISTS driver_earnings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        driver_id UUID REFERENCES users(id),
        ride_id UUID REFERENCES rides(id),
        base_fare DECIMAL(10,2) NOT NULL,
        tip_amount DECIMAL(10,2) DEFAULT 0,
        bonus_amount DECIMAL(10,2) DEFAULT 0,
        platform_fee DECIMAL(10,2) NOT NULL,
        surge_multiplier DECIMAL(3,2) DEFAULT 1.0,
        total_earned DECIMAL(10,2) NOT NULL,
        earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Driver payouts table
    await client.query(`
      CREATE TABLE IF NOT EXISTS driver_payouts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        driver_id UUID REFERENCES users(id),
        amount DECIMAL(10,2) NOT NULL,
        fee DECIMAL(10,2) DEFAULT 0,
        net_amount DECIMAL(10,2) NOT NULL,
        payout_method_id UUID,
        status VARCHAR(20) DEFAULT 'pending',
        initiated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP,
        external_transaction_id VARCHAR(100),
        failure_reason TEXT
      );
    `);

    // Driver payout methods table
    await client.query(`
      CREATE TABLE IF NOT EXISTS driver_payout_methods (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        driver_id UUID REFERENCES users(id),
        method_type VARCHAR(20) NOT NULL,
        account_name VARCHAR(100),
        account_number_masked VARCHAR(20),
        routing_number_masked VARCHAR(20),
        is_default BOOLEAN DEFAULT false,
        is_verified BOOLEAN DEFAULT false,
        external_account_id VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Tax documents table
    await client.query(`
      CREATE TABLE IF NOT EXISTS tax_documents (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        driver_id UUID REFERENCES users(id),
        tax_year INTEGER NOT NULL,
        document_type VARCHAR(20) NOT NULL,
        total_earnings DECIMAL(10,2) NOT NULL,
        total_fees DECIMAL(10,2) NOT NULL,
        net_earnings DECIMAL(10,2) NOT NULL,
        file_url TEXT,
        generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        is_available BOOLEAN DEFAULT false
      );
    `);

    // Driver applications table
    await client.query(`
      CREATE TABLE IF NOT EXISTS driver_applications (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        application_id VARCHAR(50) UNIQUE NOT NULL,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        phone VARCHAR(20) NOT NULL,
        date_of_birth DATE NOT NULL,
        ssn_encrypted TEXT NOT NULL,
        address TEXT NOT NULL,
        city VARCHAR(100),
        state VARCHAR(50),
        zip_code VARCHAR(20),

        -- License Information
        license_number VARCHAR(50) NOT NULL,
        license_state VARCHAR(50),
        license_valid_until DATE NOT NULL,
        license_image_url TEXT,

        -- Vehicle Information
        vehicle_make VARCHAR(50) NOT NULL,
        vehicle_model VARCHAR(50) NOT NULL,
        vehicle_year INTEGER NOT NULL,
        license_plate VARCHAR(20) NOT NULL,
        vehicle_color VARCHAR(30),
        vehicle_vin VARCHAR(17),

        -- Insurance Information
        insurance_company VARCHAR(100) NOT NULL,
        policy_number VARCHAR(100) NOT NULL,
        insurance_expiry_date DATE NOT NULL,
        insurance_image_url TEXT,

        -- Registration Information
        registration_expiry_date DATE NOT NULL,
        registration_image_url TEXT,

        -- Banking Information (encrypted)
        bank_name VARCHAR(100) NOT NULL,
        routing_number_encrypted TEXT NOT NULL,
        account_number_encrypted TEXT NOT NULL,
        account_holder_name VARCHAR(100) NOT NULL,

        -- Emergency Contact
        emergency_contact_name VARCHAR(100),
        emergency_contact_phone VARCHAR(20),

        -- Application Status
        application_status VARCHAR(30) DEFAULT 'pending_review',
        background_check_status VARCHAR(30) DEFAULT 'pending',
        documents_status VARCHAR(30) DEFAULT 'pending',
        vehicle_inspection_status VARCHAR(30) DEFAULT 'pending',

        -- Consents
        background_check_consent BOOLEAN NOT NULL DEFAULT false,
        data_processing_consent BOOLEAN NOT NULL DEFAULT false,
        terms_accepted BOOLEAN NOT NULL DEFAULT false,

        -- Additional Documents
        profile_photo_url TEXT,

        -- Timestamps
        submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        reviewed_at TIMESTAMP,
        approved_at TIMESTAMP,
        rejected_at TIMESTAMP,

        -- Review Notes
        review_notes TEXT,
        rejection_reason TEXT,

        -- Admin who reviewed
        reviewed_by UUID REFERENCES users(id),

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Application status history table
    await client.query(`
      CREATE TABLE IF NOT EXISTS driver_application_history (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        application_id UUID REFERENCES driver_applications(id),
        status_from VARCHAR(30),
        status_to VARCHAR(30) NOT NULL,
        changed_by UUID REFERENCES users(id),
        change_reason TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Application documents table
    await client.query(`
      CREATE TABLE IF NOT EXISTS driver_application_documents (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        application_id UUID REFERENCES driver_applications(id),
        document_type VARCHAR(50) NOT NULL, -- 'license', 'insurance', 'registration', 'profile_photo'
        file_url TEXT NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        file_size INTEGER,
        mime_type VARCHAR(100),
        upload_status VARCHAR(20) DEFAULT 'uploaded',
        verification_status VARCHAR(20) DEFAULT 'pending',
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('✅ Database schema created successfully');
  } catch (error) {
    console.error('❌ Error creating database tables:', error);
    throw error;
  } finally {
    if (client) client.release();
  }
}

// Function to insert demo data
async function insertDemoData() {
  let client;
  try {
    client = await pool.connect();

    // Create demo users for testing
    await client.query(`
      INSERT INTO users (id, email, password_hash, first_name, last_name, phone, user_type, is_verified, rating, total_rides)
      VALUES 
        ('550e8400-e29b-41d4-a716-446655440000', 'demo@rider.com', '$2a$10$demohashedpassword', 'Avi', 'Selassie', '+1234567890', 'rider', true, 4.8, 47),
        ('550e8400-e29b-41d4-a716-446655440001', 'demo@driver.com', '$2a$10$demohashedpassword', 'Demo', 'Driver', '+1234567891', 'driver', true, 4.9, 156),
        ('550e8400-e29b-41d4-a716-446655440002', 'test@rider.com', '$2a$10$demohashedpassword', 'Test', 'Rider', '+1234567892', 'rider', true, 4.6, 23),
        ('550e8400-e29b-41d4-a716-446655440003', 'test@driver.com', '$2a$10$demohashedpassword', 'Test', 'Driver', '+1234567893', 'driver', true, 4.7, 89)
      ON CONFLICT (id) DO UPDATE SET
        first_name = EXCLUDED.first_name,
        last_name = EXCLUDED.last_name,
        rating = EXCLUDED.rating,
        total_rides = EXCLUDED.total_rides;
    `);

    // Add monthly spending calculation for Avi Selassie
    await client.query(`
      INSERT INTO rides (
        id, rider_id, pickup_address, destination_address, pickup_lat, pickup_lng, 
        destination_lat, destination_lng, ride_type, status, final_fare, completed_at
      ) VALUES 
        ('ride_001_jan', '550e8400-e29b-41d4-a716-446655440000', 'Home', 'Downtown', 36.3729, -94.2088, 36.3818, -94.2087, 'standard', 'completed', 18.50, '2024-01-15 14:30:00'),
        ('ride_002_jan', '550e8400-e29b-41d4-a716-446655440000', 'Office', 'Mall', 36.3650, -94.2100, 36.3818, -94.2087, 'economy', 'completed', 12.75, '2024-01-18 09:15:00'),
        ('ride_003_jan', '550e8400-e29b-41d4-a716-446655440000', 'Restaurant', 'Home', 36.3818, -94.2087, 36.3729, -94.2088, 'standard', 'completed', 22.30, '2024-01-22 23:45:00'),
        ('ride_004_jan', '550e8400-e29b-41d4-a716-446655440000', 'Airport', 'Hotel', 36.2818, -94.3068, 36.3729, -94.2088, 'xl', 'completed', 45.80, '2024-01-25 18:20:00')
      ON CONFLICT (id) DO NOTHING;
    `);

    // Add test driver location for the new test driver
    await client.query(`
      INSERT INTO driver_locations (driver_id, latitude, longitude, heading, speed, is_available)
      VALUES 
        ('550e8400-e29b-41d4-a716-446655440001', 36.3729, -94.2088, 180.5, 0, true),
        ('550e8400-e29b-41d4-a716-446655440003', 36.3818, -94.2087, 90.0, 0, true)
      ON CONFLICT (driver_id) DO UPDATE SET
        latitude = EXCLUDED.latitude,
        longitude = EXCLUDED.longitude,
        heading = EXCLUDED.heading,
        speed = EXCLUDED.speed,
        is_available = EXCLUDED.is_available,
        updated_at = CURRENT_TIMESTAMP;
    `);

    console.log('✅ Demo data inserted successfully');
  } catch (error) {
    console.error('❌ Error inserting demo data:', error);
    throw error;
  } finally {
    if (client) client.release();
  }
}

// Function to initialize fallback data (in-memory)
function initializeFallbackData() {
  console.log('📋 Using in-memory fallback data');
  global.fallbackData = {
    users: [],
    rides: [],
    vehicles: []
  };
}

// Main initialization function
const initializeDatabase = async () => {
  console.log('🔄 Initializing database connection...');

  if (!process.env.DATABASE_URL) {
    console.log('⚠️  No DATABASE_URL found. Using in-memory fallback.');
    initializeFallbackData();
    return;
  }

  try {
    await createTables();
    await insertDemoData();
    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.warn('⚠️ Database initialization failed, using in-memory fallback:', error.message);
    initializeFallbackData();
  }
};

// Database query helpers
const db = {
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect(),

  // User operations
  async createUser(userData) {
    const { email, password_hash, first_name, last_name, phone, user_type } = userData;
    try {
      const result = await pool.query(
        `INSERT INTO users (email, password_hash, first_name, last_name, phone, user_type) 
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [email, password_hash, first_name, last_name, phone, user_type]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Database createUser error:', error);
      // Handle error, perhaps return null or throw specific exception
      return null;
    }
  },

  async getUserByEmail(email) {
    try {
      const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      return result.rows[0];
    } catch (error) {
      console.error('Database getUserByEmail error:', error);
      return null;
    }
  },

  async getUserById(id) {
    try {
      const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
      return result.rows[0];
    } catch (error) {
      console.error('Database getUserById error:', error);
      return null;
    }
  },

  // Ride operations
  // Create ride
  async createRide(rideData) {
    try {
      const rideId = uuidv4();
      const query = `
        INSERT INTO rides (
          id, rider_id, pickup_address, pickup_lat, pickup_lng,
          destination_address, destination_lat, destination_lng,
          ride_type, scheduled_time, estimated_fare, payment_method_id,
          status, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        RETURNING *
      `;

      const estimatedFare = typeof rideData.estimated_fare === 'object' ? 
        rideData.estimated_fare.total : rideData.estimated_fare;

      const values = [
        rideId, rideData.rider_id, rideData.pickup_address,
        rideData.pickup_lat, rideData.pickup_lng,
        rideData.destination_address, rideData.destination_lat, rideData.destination_lng,
        rideData.ride_type, rideData.scheduled_time, estimatedFare,
        rideData.payment_method_id, 'requested', new Date()
      ];

      const result = await this.query(query, values);
      return result.rows[0];
    } catch (error) {
      console.error('Database createRide error:', error);
      // Return a mock ride object for demo purposes
      return {
        id: uuidv4(),
        rider_id: rideData.rider_id,
        pickup_address: rideData.pickup_address,
        pickup_lat: rideData.pickup_lat,
        pickup_lng: rideData.pickup_lng,
        destination_address: rideData.destination_address,
        destination_lat: rideData.destination_lat,
        destination_lng: rideData.destination_lng,
        ride_type: rideData.ride_type,
        status: 'requested',
        created_at: new Date(),
        estimated_fare: typeof rideData.estimated_fare === 'object' ? 
          rideData.estimated_fare.total : rideData.estimated_fare
      };
    }
  },

  async updateRideStatus(rideId, status, additionalData = {}) {
    try {
      const updates = Object.keys(additionalData).map((key, index) => `${key} = $${index + 3}`).join(', ');
      const query = updates 
        ? `UPDATE rides SET status = $1, updated_at = $2, ${updates} WHERE id = $${Object.keys(additionalData).length + 3} RETURNING *`
        : `UPDATE rides SET status = $1, updated_at = $2 WHERE id = $3 RETURNING *`;

      const values = [status, new Date(), ...Object.values(additionalData), rideId];
      const result = await this.query(query, values);
      return result.rows[0];
    } catch (error) {
      console.error('Database updateRideStatus error:', error);
      // Return mock data for demo
      return {
        id: rideId,
        status,
        updated_at: new Date(),
        ...additionalData
      };
    }
  },

  async getRidesByUser(userId) {
    try {
      const result = await this.query(
        `SELECT * FROM rides WHERE rider_id = $1 OR driver_id = $1 
         ORDER BY created_at DESC`,
        [userId]
      );
      return result.rows;
    } catch (error) {
      console.error('Database getRidesByUser error:', error);
      return [];
    }
  },

  // Driver location operations
  async updateDriverLocation(driverId, locationData) {
    const { latitude, longitude, heading, speed, is_available } = locationData;

    try {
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
    } catch (error) {
      console.error('Database updateDriverLocation error:', error);
      return null;
    }
  },

  async getNearbyDrivers(lat, lng, radiusKm = 10) {
    try {
      const query = `
        SELECT id, first_name, last_name, phone, latitude, longitude, rating
        FROM users 
        WHERE user_type = 'driver' 
        AND latitude IS NOT NULL 
        AND longitude IS NOT NULL
        AND (
          6371 * acos(
            cos(radians($1)) * cos(radians(latitude)) * 
            cos(radians(longitude) - radians($2)) + 
            sin(radians($1)) * sin(radians(latitude))
          )
        ) <= $3
        ORDER BY (
          6371 * acos(
            cos(radians($1)) * cos(radians(latitude)) * 
            cos(radians(longitude) - radians($2)) + 
            sin(radians($1)) * sin(radians(latitude))
          )
        )
        LIMIT 10
      `;

      const result = await this.query(query, [lat, lng, radiusKm]);
      return result.rows;
    } catch (error) {
      console.error('Database getNearbyDrivers error:', error);
      // Return empty array if no database connection
      console.log('⚠️ Database not available - no drivers found');
      return [];
    }
  },

  // Earnings operations
  async recordDriverEarning(earningData) {
    const {
      driver_id, ride_id, base_fare, tip_amount, bonus_amount,
      platform_fee, surge_multiplier, total_earned
    } = earningData;

    try {
      const result = await pool.query(
        `INSERT INTO driver_earnings (driver_id, ride_id, base_fare, tip_amount, 
         bonus_amount, platform_fee, surge_multiplier, total_earned) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
        [driver_id, ride_id, base_fare, tip_amount, bonus_amount, 
         platform_fee, surge_multiplier, total_earned]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Database recordDriverEarning error:', error);
      return null;
    }
  },

  async getDriverEarnings(driverId, startDate, endDate) {
    try {
      const result = await this.query(`
        SELECT de.*, r.pickup_address, r.destination_address, r.completed_at
        FROM driver_earnings de
        JOIN rides r ON de.ride_id = r.id
        WHERE de.driver_id = $1 
        AND de.earned_at BETWEEN $2 AND $3
        ORDER BY de.earned_at DESC
      `, [driverId, startDate, endDate]);
      return result.rows;
    } catch (error) {
      console.error('Database getDriverEarnings error:', error);
      return [];
    }
  },

  async getDriverEarningsSummary(driverId, period) {
    let dateFilter = '';
    const now = new Date();

    switch (period) {
      case 'today':
        dateFilter = "AND DATE(de.earned_at) = CURRENT_DATE";
        break;
      case 'week':
        dateFilter = "AND de.earned_at >= DATE_TRUNC('week', CURRENT_DATE)";
        break;
      case 'month':
        dateFilter = "AND de.earned_at >= DATE_TRUNC('month', CURRENT_DATE)";
        break;
      case 'year':
        dateFilter = "AND de.earned_at >= DATE_TRUNC('year', CURRENT_DATE)";
        break;
    }

    try {
      const result = await this.query(`
        SELECT 
          COUNT(de.id) as total_rides,
          COALESCE(SUM(de.base_fare), 0) as total_base_fare,
          COALESCE(SUM(de.tip_amount), 0) as total_tips,
          COALESCE(SUM(de.bonus_amount), 0) as total_bonuses,
          COALESCE(SUM(de.platform_fee), 0) as total_fees,
          COALESCE(SUM(de.total_earned), 0) as total_earnings,
          COALESCE(AVG(de.total_earned), 0) as avg_per_ride
        FROM driver_earnings de
        WHERE de.driver_id = $1 ${dateFilter}
      `, [driverId]);
      return result.rows[0];
    } catch (error) {
      console.error('Database getDriverEarningsSummary error:', error);
      return {
        total_rides: 0, total_base_fare: 0, total_tips: 0,
        total_bonuses: 0, total_fees: 0, total_earnings: 0, avg_per_ride: 0
      };
    }
  },

  // Payout operations
  async createPayout(payoutData) {
    const {
      driver_id, amount, fee, net_amount, payout_method_id
    } = payoutData;

    try {
      const result = await pool.query(
        `INSERT INTO driver_payouts (driver_id, amount, fee, net_amount, payout_method_id) 
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [driver_id, amount, fee, net_amount, payout_method_id]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Database createPayout error:', error);
      return null;
    }
  },

  async getDriverPayouts(driverId) {
    try {
      const result = await this.query(`
        SELECT dp.*, dpm.method_type, dpm.account_name, dpm.account_number_masked
        FROM driver_payouts dp
        LEFT JOIN driver_payout_methods dpm ON dp.payout_method_id = dpm.id
        WHERE dp.driver_id = $1
        ORDER BY dp.initiated_at DESC
        LIMIT 50
      `, [driverId]);
      return result.rows;
    } catch (error) {
      console.error('Database getDriverPayouts error:', error);
      return [];
    }
  },

  async getAvailableBalance(driverId) {
    try {
      const earningsResult = await pool.query(`
        SELECT COALESCE(SUM(total_earned), 0) as total_earnings
        FROM driver_earnings
        WHERE driver_id = $1
      `, [driverId]);

      const payoutsResult = await pool.query(`
        SELECT COALESCE(SUM(amount), 0) as total_payouts
        FROM driver_payouts
        WHERE driver_id = $1 AND status = 'completed'
      `, [driverId]);

      const totalEarnings = parseFloat(earningsResult.rows[0].total_earnings);
      const totalPayouts = parseFloat(payoutsResult.rows[0].total_payouts);

      return {
        totalEarnings,
        totalPayouts,
        availableBalance: totalEarnings - totalPayouts
      };
    } catch (error) {
      console.error('Database getAvailableBalance error:', error);
      return { totalEarnings: 0, totalPayouts: 0, availableBalance: 0 };
    }
  },

  // Payout methods operations
  async addPayoutMethod(methodData) {
    const {
      driver_id, method_type, account_name, account_number_masked,
      routing_number_masked, external_account_id
    } = methodData;

    try {
      const result = await pool.query(
        `INSERT INTO driver_payout_methods (driver_id, method_type, account_name, 
         account_number_masked, routing_number_masked, external_account_id) 
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [driver_id, method_type, account_name, account_number_masked, 
         routing_number_masked, external_account_id]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Database addPayoutMethod error:', error);
      return null;
    }
  },

  async getDriverPayoutMethods(driverId) {
    try {
      const result = await this.query(
        'SELECT * FROM driver_payout_methods WHERE driver_id = $1 ORDER BY is_default DESC, created_at DESC',
        [driverId]
      );
      return result.rows;
    } catch (error) {
      console.error('Database getDriverPayoutMethods error:', error);
      return [];
    }
  },

  // Payment method operations
  async addPaymentMethod(userId, paymentMethodData) {
    const {
      stripe_pm_id, type, brand, last4, exp_month, exp_year, is_default
    } = paymentMethodData;

    try {
      const result = await pool.query(
        `INSERT INTO payment_methods (user_id, stripe_pm_id, type, brand, last4, exp_month, exp_year, is_default)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
        [userId, stripe_pm_id, type, brand, last4, exp_month, exp_year, is_default]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Database addPaymentMethod error:', error);
      return null;
    }
  },

  async getPaymentMethods(userId) {
    try {
      const result = await this.query(
        'SELECT * FROM payment_methods WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC',
        [userId]
      );
      return result.rows;
    } catch (error) {
      console.error('Database getPaymentMethods error:', error);
      return [];
    }
  },

  async deletePaymentMethod(userId, stripePaymentMethodId) {
    try {
      const result = await this.query(
        'DELETE FROM payment_methods WHERE user_id = $1 AND stripe_pm_id = $2 RETURNING *',
        [userId, stripePaymentMethodId]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Database deletePaymentMethod error:', error);
      return null;
    }
  },

  async setDefaultPaymentMethod(userId, stripePaymentMethodId) {
    let client;
    try {
      client = await pool.connect();
      await client.query('BEGIN'); // Start transaction

      // First, set all methods to non-default
      await client.query(
        'UPDATE payment_methods SET is_default = false WHERE user_id = $1',
        [userId]
      );

      // Then set the selected one as default
      const result = await client.query(
        'UPDATE payment_methods SET is_default = true WHERE user_id = $1 AND stripe_pm_id = $2 RETURNING *',
        [userId, stripePaymentMethodId]
      );
      
      await client.query('COMMIT'); // Commit transaction
      return result.rows[0];
    } catch (error) {
      if (client) await client.query('ROLLBACK'); // Rollback on error
      console.error('Database setDefaultPaymentMethod error:', error);
      return null;
    } finally {
      if (client) client.release();
    }
  }
};

module.exports = { pool, db, initializeDatabase };