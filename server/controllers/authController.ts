import { Request, Response } from 'express';
import mongoose from 'mongoose';
import User from '../models/User';
import jwt from 'jsonwebtoken';
import { dbConnectionError } from '../config/db';

// Check if DB is connected
const checkDBConnection = (res: Response) => {
  if (mongoose.connection.readyState !== 1) {
    const errorMsg = dbConnectionError || 'Database is not connected. Please check your MONGODB_URI in Secrets.';
    res.status(503).json({
      success: false,
      error: errorMsg
    });
    return false;
  }
  return true;
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req: Request, res: Response) => {
  if (!checkDBConnection(res)) return;
  
  try {
    const { name, email, password } = req.body;
    console.log(`Register attempt for: ${email}`);

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      console.warn(`Register failed: User already exists: ${email}`);
      return res.status(400).json({ success: false, error: 'Email already registered' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
    });

    console.log(`User registered successfully: ${email}`);
    sendTokenResponse(user, 201, res);
  } catch (err: any) {
    console.error('Registration Error:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Internal Server Error',
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req: Request, res: Response) => {
  if (!checkDBConnection(res)) return;

  try {
    const { email, password } = req.body;
    console.log(`Login attempt for: ${email}`);

    // Validate email & password
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Please provide an email and password' });
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      console.warn(`Login failed: User not found for email: ${email}`);
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    console.log(`User found: ${user.email}. Comparing passwords...`);

    // Check if password matches
    const isMatch = await (user as any).matchPassword(password);

    if (!isMatch) {
      console.warn(`Login failed: Password mismatch for email: ${email}`);
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    console.log(`Login successful for user: ${email}`);
    sendTokenResponse(user, 200, res);
  } catch (err: any) {
    console.error('Login Error:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Internal Server Error',
    });
  }
};

// Get token from model, create cookie and send response
const sendTokenResponse = (user: any, statusCode: number, res: Response) => {
  // Create token
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret', {
    expiresIn: '30d',
  });

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
};
