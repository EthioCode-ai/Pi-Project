const jwt = require('jsonwebtoken');

// JWT Secret (must match client)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

/**
 * Generate valid JWT tokens for demo users
 */
class JWTGenerator {
  static generateDemoTokens() {
    const now = Math.floor(Date.now() / 1000);
    const farFuture = 9999999999; // Never expires for demo
    
    const demoUsers = {
      rider: {
        userId: '550e8400-e29b-41d4-a716-446655440000',
        userType: 'rider',
        email: 'test@rider.com',
        iat: now,
        exp: farFuture
      },
      driver: {
        userId: '550e8400-e29b-41d4-a716-446655440001',
        userType: 'driver', 
        email: 'test@driver.com',
        iat: now,
        exp: farFuture
      },
      admin: {
        userId: '550e8400-e29b-41d4-a716-446655440002',
        userType: 'admin',
        email: 'test@admin.com', 
        iat: now,
        exp: farFuture
      }
    };

    const tokens = {};
    for (const [userType, userData] of Object.entries(demoUsers)) {
      tokens[userType] = jwt.sign(userData, JWT_SECRET);
    }

    console.log('🔑 Generated demo JWT tokens:');
    console.log(JSON.stringify(tokens, null, 2));
    
    return tokens;
  }

  /**
   * Generate token for a specific user
   */
  static generateUserToken(userId, userType, email, expiresInDays = 30) {
    const payload = {
      userId,
      userType,
      email,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (expiresInDays * 24 * 60 * 60)
    };

    return jwt.sign(payload, JWT_SECRET);
  }

  /**
   * Verify token (same as middleware)
   */
  static verifyToken(token) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (error) {
      console.error('Token verification failed:', error.message);
      return null;
    }
  }
}

module.exports = JWTGenerator;