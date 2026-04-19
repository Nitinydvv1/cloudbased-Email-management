import IORedis from 'ioredis';

const getRedisUrl = () => {
  let url = process.env.REDIS_URL || 'redis://localhost:6379';
  
  // Decode in case it's URL encoded (e.g. %20)
  try {
    url = decodeURIComponent(url);
  } catch (e) {
    // Ignore decode errors
  }

  // Clean up common copy-paste artifacts from CLI commands
  // e.g., " --tls -u redis://..." or just leading spaces
  url = url.replace(/.*?(rediss?:\/\/)/, '$1').trim();
  
  return url;
};

const redisUrl = getRedisUrl();
const maskedUrl = redisUrl.replace(/:(.*)@/, ':****@');
console.log(`Connecting to Redis at: ${maskedUrl}`);

// For Upstash/TLS, we need to ensure the URL starts with rediss://
// or provide the tls option.
const isTls = redisUrl.startsWith('rediss://') || redisUrl.includes('upstash.io');

export const redisConnection = new IORedis(redisUrl, {
  maxRetriesPerRequest: null,
  tls: isTls ? { rejectUnauthorized: false } : undefined,
});

redisConnection.on('connect', () => {
  console.log('Redis connected successfully');
});

redisConnection.on('error', (err) => {
  console.error('Redis connection error:', err.message);
});
