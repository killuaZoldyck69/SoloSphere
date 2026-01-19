import express from 'express';
import admin from '../utils/firebaseAdmin.js';
import { generateToken } from '../utils/jwt.js';

const router = express.Router();

router.post('/jwt', async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ message: 'Firebase ID token is required' });
    }

    // Verify Firebase token
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const { email, name, picture } = decodedToken;

    // Generate JWT
    const jwtToken = generateToken({ email, name, picture });

    // Set HttpOnly cookie
    res.cookie('token', jwtToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({ 
      message: 'Authentication successful',
      user: { email, name, picture }
    });
  } catch (error) {
    console.error('JWT route error:', error);
    res.status(401).json({ message: 'Invalid Firebase token' });
  }
});

router.post('/jwt/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
});

export default router;
