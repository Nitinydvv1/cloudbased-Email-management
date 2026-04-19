import { Response } from 'express';
import mongoose from 'mongoose';
import Email from '../models/Email';
import { sendEmail } from '../services/emailService';
import { addEmailToQueue } from '../services/queueService';

// Check if DB is connected
const checkDBConnection = (res: Response) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      error: 'Database is not connected. Please check your MONGODB_URI in Secrets.'
    });
    return false;
  }
  return true;
};

// @desc    Send a single email (Direct)
// @route   POST /api/emails/send
// @access  Private
export const sendSingleEmail = async (req: any, res: Response) => {
  if (!checkDBConnection(res)) return;
  
  try {
    const { recipient, subject, body } = req.body;

    if (!recipient || !subject || !body) {
      return res.status(400).json({ success: false, error: 'Please provide recipient, subject and body' });
    }

    // Create email record
    const emailRecord = await Email.create({
      recipient,
      subject,
      body,
      userId: req.user._id,
      status: 'pending'
    });

    try {
      const sendResult = await sendEmail(recipient, subject, body);
      
      // Update status to sent (or simulated)
      emailRecord.status = sendResult.simulated ? 'failed' : 'sent';
      if (sendResult.simulated) {
        emailRecord.error = sendResult.details;
      }
      await emailRecord.save();

      res.status(200).json({
        success: true,
        data: emailRecord,
        simulated: sendResult.simulated,
        details: sendResult.details
      });
    } catch (sendErr: any) {
      // Update status to failed
      emailRecord.status = 'failed';
      emailRecord.error = sendErr.message;
      await emailRecord.save();

      res.status(500).json({
        success: false,
        error: 'Email failed to send',
        details: sendErr.message
      });
    }
  } catch (err: any) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Send bulk emails (Queue-based)
// @route   POST /api/emails/bulk
// @access  Private
export const sendBulkEmails = async (req: any, res: Response) => {
  if (!checkDBConnection(res)) return;

  try {
    const { recipients, subject, body } = req.body;

    if (!recipients || !Array.isArray(recipients) || !subject || !body) {
      return res.status(400).json({ success: false, error: 'Please provide recipients (array), subject and body' });
    }

    const emailRecords = [];

    for (const recipient of recipients) {
      // Create email record in DB
      const emailRecord = await Email.create({
        recipient,
        subject,
        body,
        userId: req.user._id,
        status: 'pending'
      });

      // Add to BullMQ
      await addEmailToQueue({
        emailId: emailRecord._id,
        recipient,
        subject,
        body
      });

      emailRecords.push(emailRecord);
    }

    res.status(200).json({
      success: true,
      count: emailRecords.length,
      message: `${emailRecords.length} emails added to queue`
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Get all emails for logged in user
// @route   GET /api/emails
// @access  Private
export const getEmails = async (req: any, res: Response) => {
  if (!checkDBConnection(res)) return;

  try {
    const emails = await Email.find({ userId: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: emails.length,
      data: emails
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};
