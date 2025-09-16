/**
 * Comprehensive Authentication Token Management
 * Handles JWT tokens, expiration, refresh, and fallbacks
 */

interface TokenData {
  token: string;
  userId: string;
  userType: string;
  expiresAt: number;
}

interface AuthContext {
  isAuthenticated: boolean;
  token: string | null;
  userId: string | null;
  userType: string | null;
}

class AuthTokenManager {
  private static instance: AuthTokenManager;
  private refreshTimer: NodeJS.Timeout | null = null;
  
  // Token version to force cache invalidation when tokens are updated
  private readonly TOKEN_VERSION = '2.0_fresh_secrets';
  
  // Demo tokens are now fetched from server to ensure JWT_SECRET alignment
  
  // JWT Secret (must match server)
  private readonly JWT_SECRET = 'your-secret-key-change-in-production';

  public static getInstance(): AuthTokenManager {
    if (!AuthTokenManager.instance) {
      AuthTokenManager.instance = new AuthTokenManager();
    }
    return AuthTokenManager.instance;
  }

  constructor() {
    this.clearCachedTokensIfVersionMismatch();
    this.setupTokenRefresh();
    this.validateStoredToken();
  }

  /**
   * Clear cached tokens if they were created with different token version (force fresh tokens)
   */
  private clearCachedTokensIfVersionMismatch(): void {
    const storedVersion = localStorage.getItem('authTokenVersion');
    if (storedVersion !== this.TOKEN_VERSION) {
      console.log(`🔄 Token version changed from ${storedVersion} to ${this.TOKEN_VERSION} - clearing cache`);
      localStorage.removeItem('authToken');
      localStorage.removeItem('tokenData');
      localStorage.removeItem('token');
      localStorage.setItem('authTokenVersion', this.TOKEN_VERSION);
    }
  }

  /**
   * Get valid authentication token with automatic refresh and role checking
   */
  public async getValidToken(): Promise<string | null> {
    console.log('🔑 AuthTokenManager: Getting valid token...');
    
    // Determine required user type based on current page
    const requiredUserType = this.getRequiredUserType();
    console.log(`🎯 Current page requires: ${requiredUserType} token`);
    
    // First try stored token and check if it matches required role
    const storedToken = this.getStoredToken();
    if (storedToken && this.isTokenValid(storedToken)) {
      const decoded = this.decodeToken(storedToken);
      if (decoded && decoded.userType === requiredUserType) {
        console.log(`✅ Using stored valid ${decoded.userType} token`);
        return storedToken;
      } else {
        console.log(`🔄 Stored token is for ${decoded?.userType}, but need ${requiredUserType}. Switching...`);
      }
    }

    // Fetch fresh demo token from server for the required role
    try {
      const demoToken = await this.fetchServerDemoToken(requiredUserType);
      if (demoToken) {
        console.log(`✅ Fetched fresh ${requiredUserType} demo token from server`);
        this.storeToken(demoToken);
        return demoToken;
      }
    } catch (error) {
      console.error('Failed to fetch demo token from server:', error);
    }

    // If no valid token, try to refresh
    const refreshedToken = this.refreshToken();
    if (refreshedToken) {
      console.log('✅ Token refreshed successfully');
      return refreshedToken;
    }

    console.log('❌ No valid token available');
    return null;
  }

  /**
   * Store token with metadata
   */
  public storeToken(token: string): void {
    try {
      const decoded = this.decodeToken(token);
      if (decoded) {
        const tokenData: TokenData = {
          token,
          userId: decoded.userId,
          userType: decoded.userType,
          expiresAt: decoded.exp * 1000 // Convert to milliseconds
        };
        
        localStorage.setItem('authToken', token);
        localStorage.setItem('token', token); // For backward compatibility
        localStorage.setItem('tokenData', JSON.stringify(tokenData));
        
        console.log(`✅ Token stored: ${decoded.userType} user ${decoded.userId}`);
      }
    } catch (error) {
      console.error('❌ Error storing token:', error);
    }
  }

  /**
   * Get stored token from localStorage
   */
  public getStoredToken(): string | null {
    // Try multiple storage keys for compatibility
    return localStorage.getItem('authToken') || 
           localStorage.getItem('token') ||
           null;
  }

  /**
   * Get current authentication context
   */
  public getAuthContext(): AuthContext {
    const token = this.getValidToken();
    if (!token) {
      return {
        isAuthenticated: false,
        token: null,
        userId: null,
        userType: null
      };
    }

    const decoded = this.decodeToken(token);
    return {
      isAuthenticated: true,
      token,
      userId: decoded?.userId || null,
      userType: decoded?.userType || null
    };
  }

  /**
   * Check if token is valid and not expired
   */
  public isTokenValid(token: string): boolean {
    try {
      const decoded = this.decodeToken(token);
      if (!decoded || !decoded.exp) return false;
      
      const currentTime = Math.floor(Date.now() / 1000);
      const isExpired = decoded.exp <= currentTime;
      
      console.log(`🔍 Token validation: exp=${decoded.exp}, now=${currentTime}, expired=${isExpired}`);
      return !isExpired;
    } catch (error) {
      console.error('❌ Token validation error:', error);
      return false;
    }
  }

  /**
   * Decode JWT token (client-side for development - not secure)
   */
  private decodeToken(token: string): any {
    try {
      if (this.isDemoToken(token)) {
        return this.decodeDemoToken(token);
      }
      
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      
      const payload = parts[1];
      const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
      return decoded;
    } catch (error) {
      console.error('❌ Token decode error:', error);
      return null;
    }
  }

  /**
   * Check if token is a demo token
   */
  private isDemoToken(token: string): boolean {
    return Object.values(this.DEMO_TOKENS).includes(token);
  }

  /**
   * Decode demo token (predefined payload)
   */
  private decodeDemoToken(token: string): any {
    for (const [userType, demoToken] of Object.entries(this.DEMO_TOKENS)) {
      if (token === demoToken) {
        return {
          userId: userType === 'rider' ? '550e8400-e29b-41d4-a716-446655440000' :
                  userType === 'driver' ? '550e8400-e29b-41d4-a716-446655440001' :
                  '550e8400-e29b-41d4-a716-446655440002',
          userType,
          email: `test@${userType}.com`,
          exp: 9999999999 // Never expires
        };
      }
    }
    return null;
  }

  /**
   * Determine required user type based on current page
   */
  private getRequiredUserType(): string {
    const path = window.location.pathname;
    
    if (path.includes('/driver')) {
      return 'driver';
    } else if (path.includes('/dashboard') || path.includes('/admin')) {
      return 'admin';
    } else if (path.includes('/rider') || path === '/') {
      return 'rider';
    }
    
    return 'rider'; // Default to rider
  }

  /**
   * Get demo token for specific user type
   */
  private getDemoTokenForUserType(userType: string): string | null {
    const tokenMap: { [key: string]: string } = this.DEMO_TOKENS;
    return tokenMap[userType] || this.DEMO_TOKENS.rider;
  }

  /**
   * Get appropriate demo token based on current page (legacy method)
   */
  private getDemoToken(): string | null {
    const userType = this.getRequiredUserType();
    return this.getDemoTokenForUserType(userType);
  }

  /**
   * Refresh expired token (mock implementation for demo)
   */
  private refreshToken(): string | null {
    console.log('🔄 Attempting to refresh token...');
    
    // In a real app, this would call a refresh endpoint
    // For demo, we just return a new demo token
    const demoToken = this.getDemoToken();
    if (demoToken) {
      this.storeToken(demoToken);
      return demoToken;
    }
    
    return null;
  }

  /**
   * Setup automatic token refresh
   */
  private setupTokenRefresh(): void {
    // Check token validity every 5 minutes
    this.refreshTimer = setInterval(() => {
      console.log('🔄 Periodic token validation...');
      this.validateStoredToken();
    }, 5 * 60 * 1000);
  }

  /**
   * Validate and refresh stored token if needed
   */
  private validateStoredToken(): void {
    const token = this.getStoredToken();
    if (!token || !this.isTokenValid(token)) {
      console.log('🔄 Token invalid, refreshing...');
      this.refreshToken();
    }
  }

  /**
   * Clear all stored tokens and logout
   */
  public logout(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('token');
    localStorage.removeItem('tokenData');
    
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
    
    console.log('🚪 User logged out, tokens cleared');
  }

  /**
   * Generate authorization header
   */
  public getAuthHeaders(): Record<string, string> {
    const token = this.getValidToken();
    return token ? {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    } : {
      'Content-Type': 'application/json'
    };
  }
}

// Singleton instance
const authTokenManager = AuthTokenManager.getInstance();

// Export convenience functions
export const getAuthToken = (): string | null => authTokenManager.getValidToken();
export const getAuthHeaders = (): Record<string, string> => authTokenManager.getAuthHeaders();
export const getAuthContext = (): AuthContext => authTokenManager.getAuthContext();
export const isAuthenticated = (): boolean => authTokenManager.getAuthContext().isAuthenticated;
export const logout = (): void => authTokenManager.logout();
export const storeAuthToken = (token: string): void => authTokenManager.storeToken(token);

export default authTokenManager;