import express from 'express';
import { getAnalytics } from '../controllers/analyticsController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.use(protect);

router.get('/', getAnalytics);

router.get('/config', (req, res) => {
  res.json({
    mockMode: process.env.MOCK_SENDING === 'true',
    verifiedDomain: !!process.env.FROM_EMAIL && !process.env.FROM_EMAIL.endsWith('@gmail.com')
  });
});

export default router;
