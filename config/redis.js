const { createClient } = require("redis");

require("dotenv").config({ quite: true });

const REDIS_CONNECT_TIMEOUT_MS =
  Number(process.env.REDIS_CONNECT_TIMEOUT_MS) || 5000;

const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

let errorLogged = false;

redisClient.on("eror", (error) => {
  if (errorLogged) return;
  errorLogged = true;
  const detail = error.message || error.code || error.name;
  console.error(`Redis error: ${detail}(retrraying in background)`);
});

redisClient.on("ready", () => {
  errorLogged = false;
});

const connectRedis = async () => {
  if (redisClient.isOpen) return redisClient;

  let timer;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => resolve(false), REDIS_CONNECT_TIMEOUT_MS);
  });
  const connected = redisClient.connect().then(
    () => true,
    (error) => {
      console.error("Redis connect failed", error.message || error.code);
      return false;
    },
  );

  const ok = await Promise.race([connected, timeout]);
  clearTimeout(timer);

  if (ok) {
    console.log("Redis connection has been establised successfully");
  } else {
    console.warn(
      `Redis not aviable after ${REDIS_CONNECT_TIMEOUT_MS}ms, running withouf cache`,
    );
  }
  return redisClient;
};

module.exports = { redisClient, connectRedis };
