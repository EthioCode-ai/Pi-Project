const jwt = require('jsonwebtoken');

// JWT Secret (in production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Authentication middleware for JWT tokens
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, payload) => {
    if (err) {
      console.log(`🔐 JWT verification failed for ${req.method} ${req.path}:`, err.message);
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    
    // Normalize role field from userType/role/user_type
    const role = payload.role || payload.userType || payload.user_type;
    req.user = {
      id: payload.userId || payload.sub,
      role: role,
      email: payload.email,
      userType: payload.userType  // Keep original for compatibility
    };
    
    console.log(`🔐 JWT verified for ${req.method} ${req.path}: user=${req.user.id}, role=${req.user.role}`);
    next();
  });
};

// API Key validation middleware
const apiKeyMiddleware = (requiredPermissions = []) => {
  return (req, res, next) => {
    const apiKey = req.headers['x-api-key'] || req.query.apiKey;
    
    // Check for JWT Bearer token as alternative to API key
    if (!apiKey) {
      const authHeader = req.headers['authorization'];
      const jwtToken = authHeader && authHeader.split(' ')[1];
      
      if (jwtToken) {
        // Try to validate JWT token using same secret
        try {
          const decoded = jwt.verify(jwtToken, JWT_SECRET);
          const userRole = decoded.userType || decoded.role;
          
          console.log(`🔐 API Key Middleware (auth.js): Accepting JWT token for ${req.method} ${req.originalUrl} (role: ${userRole})`);
          
          // Check if JWT user has required admin permissions
          const hasRequiredPermissions = requiredPermissions.every(permission =>
            permission === 'admin' && userRole === 'admin'
          );
          
          if (hasRequiredPermissions) {
            req.user = decoded; // Set user from JWT
            return next();
          } else {
            console.log(`🔐 API Key Middleware (auth.js): JWT role '${userRole}' insufficient for permissions: ${requiredPermissions}`);
            return res.status(403).json({
              error: 'Insufficient permissions',
              message: 'JWT token does not have the required admin permissions'
            });
          }
        } catch (jwtError) {
          console.log(`🔐 API Key Middleware (auth.js): Invalid JWT token for ${req.method} ${req.originalUrl}:`, jwtError.message);
        }
      }
      
      return res.status(401).json({
        error: 'API key required',
        message: 'Please provide a valid API key in the x-api-key header or Authorization Bearer token'
      });
    }

    // For this demo, we'll use predefined API keys
    // In production, these would be stored in a database with proper permissions
    const validApiKeys = {
      'admin-key-demo-123': ['admin'],
      'rider-key-demo-456': ['rider'],  
      'driver-key-demo-789': ['driver'],
      'master-key-demo-000': ['admin', 'rider', 'driver'] // Master key for all permissions
    };

    const keyPermissions = validApiKeys[apiKey];
    if (!keyPermissions) {
      return res.status(401).json({
        error: 'Invalid API key',
        message: 'The provided API key is not valid'
      });
    }

    // Check if the key has required permissions
    const hasPermission = requiredPermissions.length === 0 || 
                         requiredPermissions.some(permission => keyPermissions.includes(permission));

    if (!hasPermission) {
      return res.status(403).json({
        error: 'Insufficient permissions',
        message: `This API key does not have the required permissions: ${requiredPermissions.join(', ')}`
      });
    }

    // Add key info to request for logging/debugging
    req.apiKey = {
      key: apiKey,
      permissions: keyPermissions
    };

    next();
  };
};

module.exports = {
  authenticateToken,
  apiKeyMiddleware
};