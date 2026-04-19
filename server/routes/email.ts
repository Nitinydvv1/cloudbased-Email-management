import express from 'express';
import { sendSingleEmail, getEmails, sendBulkEmails } from '../controllers/emailController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.use(protect);

router.get('/', getEmails);
router.post('/send', sendSingleEmail);
router.post('/bulk', sendBulkEmails);

export default router;
