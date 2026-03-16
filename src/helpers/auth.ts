import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'demo-key';

export interface TokenPayload {
  id: string;
  email: string;
  iat: number;
  exp: number;
}

export const verifyToken = (token: string): TokenPayload | null => {
  try {
    if (!token) {
      return null;
    }

    // Remove 'Bearer ' prefix if present
    console.log('Verifying token:', token);
    console.log('Using JWT_SECRET:', JWT_SECRET);
    const cleanToken = token.startsWith('Bearer ') ? token.slice(7) : token;

    const decoded = jwt.verify(cleanToken, JWT_SECRET) as TokenPayload;
    return decoded;
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
};

export const extractTokenFromRequest = (params: any): string | null => {
  // Check in params.headers
  if (params?.headers?.authorization) {
    return params.headers.authorization;
  }
  
  // Check in params.token
  if (params?.token) {
    return params.token;
  }

  return null;
};