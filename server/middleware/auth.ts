import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';

export const protect = async (req: any, res: Response, next: NextFunction) => {
  let token;

  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer')) {
    // Robustly extract token even if there are multiple spaces
    const parts = authHeader.split(/\s+/);
    if (parts.length >= 2) {
      token = parts[1];
    }
  }

  if (!token || token === 'undefined' || token === 'null' || token === '') {
    console.warn(`Auth failed: Invalid token string received: "${token}" for route ${req.originalUrl}`);
    return res.status(401).json({ success: false, error: 'Token is missing or invalid' });
  }

  try {
    const secret = process.env.JWT_SECRET || 'secret';
    
    // Check if token has exactly 2 dots (JWT format)
    if (token.split('.').length !== 3) {
      console.error(`Auth failed: JWT malformed string received: "${token.substring(0, 10)}..."`);
      return res.status(401).json({ success: false, error: 'Security token format is incorrect. Please log out and log in again.' });
    }

    const decoded: any = jwt.verify(token, secret);
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return res.status(401).json({ success: false, error: 'User no longer exists' });
    }

    next();
  } catch (err: any) {
    console.warn(`Auth failed: ${err.message}`);
    const errorMsg = err.message === 'jwt expired' ? 'Your session has expired. Please log in again.' : 'Invalid security token';
    return res.status(401).json({ success: false, error: errorMsg });
  }
};
