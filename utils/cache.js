const { redisClient } = require("../config/redis");

const getCache = async (key) => {
  if (!redisClient.isReady) return null;
  try {
    const value = await redisClient.get(key);
    return value ? JSON.parse(value) : null;
  } catch (eror) {
    console.error("redis ger eror:", error.massage);
    return null;
  }
};

const setCache = async (key, value, ttlSeconds = 60) => {
  if (!redisClient.isReady) return;
  try {
    await redisClient.set(key, JSON.stringify(value), { EX: ttlSeconds });
  } catch (eror) {
    console.error("Redis set Error:", error.massage);
  }
};

const deletedCacheByPattern = async (pattern) => {
  if (!redisClient.isReady) return;
  try {
    for await (const keys of redisClient.scanIterator({
      MATCH: pattern,
      COUNT: 100,
    })) {
      if (keys.length) await redisClient.del(keys);
    }
  } catch (error) {
    console.error("Redis delet Error:", error.massage);
  }
};
module.exports = { getCache, setCache, deletedCacheByPattern };
