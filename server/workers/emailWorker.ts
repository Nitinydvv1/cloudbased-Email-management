import { Worker, Job } from 'bullmq';
import { redisConnection } from '../config/redis';
import { sendEmail } from '../services/emailService';
import Email from '../models/Email';

export const startEmailWorker = () => {
  const worker = new Worker(
    'EmailQueue',
    async (job: Job) => {
      const { emailId, recipient, subject, body } = job.data;

      try {
        const sendResult = await sendEmail(recipient, subject, body);
        
        // Update DB status (mark as failed if simulated to keep stats accurate)
        const status = sendResult.simulated ? 'failed' : 'sent';
        const updateData: any = { status };
        if (sendResult.simulated) {
          updateData.error = sendResult.details;
        }

        await Email.findByIdAndUpdate(emailId, updateData);
        console.log(`Job ${job.id} ${sendResult.simulated ? 'simulated' : 'completed'}: Email to ${recipient}`);
      } catch (error: any) {
        console.error(`Job ${job.id} failed:`, error.message);
        
        // If it's a test mode limit, don't keep retrying as it will always fail
        const isTestLimit = error.message.includes('TEST_MODE_LIMIT');

        // Update DB status on final attempt failure OR if it's a non-retryable test limit
        if (isTestLimit || job.attemptsMade >= (job.opts.attempts || 1) - 1) {
          await Email.findByIdAndUpdate(emailId, { 
            status: 'failed',
            error: error.message 
          });
          
          if (isTestLimit) return; // Stop retrying
        }
        throw error; // Re-throw to trigger BullMQ retry
      }
    },
    { connection: redisConnection }
  );

  worker.on('completed', (job) => {
    console.log(`Worker: Job ${job.id} has completed!`);
  });

  worker.on('failed', (job, err) => {
    console.log(`Worker: Job ${job?.id} has failed with ${err.message}`);
  });

  console.log('Email Worker started');
};
