import { createClient, RedisClientType } from 'redis';
import { logger } from '@/utils/logger';

let redisClient: RedisClientType;

export async function connectRedis(): Promise<RedisClientType> {
  try {
    redisClient = createClient({
      socket: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379')
      },
      password: process.env.REDIS_PASSWORD || undefined,
      database: parseInt(process.env.REDIS_DB || '0')
    });

    redisClient.on('error', (err) => {
      logger.error('Redis client error:', err);
    });

    redisClient.on('connect', () => {
      logger.info('Redis client connected');
    });

    redisClient.on('ready', () => {
      logger.info('Redis client ready');
    });

    redisClient.on('end', () => {
      logger.info('Redis client disconnected');
    });

    await redisClient.connect();
    return redisClient;
  } catch (error) {
    logger.error('Failed to connect to Redis:', error);
    throw error;
  }
}

export async function disconnectRedis(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    logger.info('Disconnected from Redis');
  }
}

export async function setCache(
  key: string, 
  value: any, 
  ttl?: number
): Promise<void> {
  try {
    const serializedValue = JSON.stringify(value);
    if (ttl) {
      await redisClient.setEx(key, ttl, serializedValue);
    } else {
      await redisClient.set(key, serializedValue);
    }
  } catch (error) {
    logger.error('Failed to set cache:', { key, error });
    throw error;
  }
}

export async function getCache<T>(key: string): Promise<T | null> {
  try {
    const value = await redisClient.get(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    logger.error('Failed to get cache:', { key, error });
    return null;
  }
}

export async function deleteCache(key: string): Promise<void> {
  try {
    await redisClient.del(key);
  } catch (error) {
    logger.error('Failed to delete cache:', { key, error });
    throw error;
  }
}

export async function existsCache(key: string): Promise<boolean> {
  try {
    const result = await redisClient.exists(key);
    return result === 1;
  } catch (error) {
    logger.error('Failed to check cache existence:', { key, error });
    return false;
  }
}

export async function setSession(
  sessionId: string, 
  sessionData: any, 
  ttl?: number
): Promise<void> {
  const key = `session:${sessionId}`;
  const defaultTtl = parseInt(process.env.REDIS_TTL || '3600');
  await setCache(key, sessionData, ttl || defaultTtl);
}

export async function getSession(sessionId: string): Promise<any | null> {
  const key = `session:${sessionId}`;
  return await getCache(key);
}

export async function deleteSession(sessionId: string): Promise<void> {
  const key = `session:${sessionId}`;
  await deleteCache(key);
}

export async function setUserOnline(userId: string, socketId: string): Promise<void> {
  const key = `user:online:${userId}`;
  await setCache(key, { socketId, lastSeen: new Date().toISOString() });
}

export async function setUserOffline(userId: string): Promise<void> {
  const key = `user:online:${userId}`;
  await deleteCache(key);
}

export async function isUserOnline(userId: string): Promise<boolean> {
  const key = `user:online:${userId}`;
  return await existsCache(key);
}

export async function getOnlineUsers(): Promise<string[]> {
  try {
    const keys = await redisClient.keys('user:online:*');
    return keys.map(key => key.replace('user:online:', ''));
  } catch (error) {
    logger.error('Failed to get online users:', error);
    return [];
  }
}

export async function incrementCounter(key: string, amount: number = 1): Promise<number> {
  try {
    return await redisClient.incrBy(key, amount);
  } catch (error) {
    logger.error('Failed to increment counter:', { key, error });
    throw error;
  }
}

export async function decrementCounter(key: string, amount: number = 1): Promise<number> {
  try {
    return await redisClient.decrBy(key, amount);
  } catch (error) {
    logger.error('Failed to decrement counter:', { key, error });
    throw error;
  }
}

export async function addToSet(key: string, ...members: string[]): Promise<number> {
  try {
    return await redisClient.sAdd(key, members);
  } catch (error) {
    logger.error('Failed to add to set:', { key, error });
    throw error;
  }
}

export async function removeFromSet(key: string, ...members: string[]): Promise<number> {
  try {
    return await redisClient.sRem(key, members);
  } catch (error) {
    logger.error('Failed to remove from set:', { key, error });
    throw error;
  }
}

export async function getSetMembers(key: string): Promise<string[]> {
  try {
    return await redisClient.sMembers(key);
  } catch (error) {
    logger.error('Failed to get set members:', { key, error });
    return [];
  }
}

export async function publishToChannel(channel: string, message: any): Promise<void> {
  try {
    await redisClient.publish(channel, JSON.stringify(message));
  } catch (error) {
    logger.error('Failed to publish to channel:', { channel, error });
    throw error;
  }
}

export async function subscribeToChannel(
  channel: string, 
  callback: (message: any) => void
): Promise<void> {
  try {
    const subscriber = redisClient.duplicate();
    await subscriber.connect();
    
    await subscriber.subscribe(channel, (message) => {
      try {
        const parsedMessage = JSON.parse(message);
        callback(parsedMessage);
      } catch (error) {
        logger.error('Failed to parse Redis message:', error);
      }
    });
  } catch (error) {
    logger.error('Failed to subscribe to channel:', { channel, error });
    throw error;
  }
}

export const redis = {
  connect: connectRedis,
  disconnect: disconnectRedis,
  set: setCache,
  get: getCache,
  delete: deleteCache,
  exists: existsCache,
  session: {
    set: setSession,
    get: getSession,
    delete: deleteSession
  },
  users: {
    setOnline: setUserOnline,
    setOffline: setUserOffline,
    isOnline: isUserOnline,
    getOnline: getOnlineUsers
  },
  counter: {
    increment: incrementCounter,
    decrement: decrementCounter
  },
  set: {
    add: addToSet,
    remove: removeFromSet,
    members: getSetMembers
  },
  pubsub: {
    publish: publishToChannel,
    subscribe: subscribeToChannel
  }
};
