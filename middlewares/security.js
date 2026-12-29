require("dotenv").config({ quiet: true });
const helmet = require("helmet");
const cors = require("cors");
const { rateLimit } = require("express-rate-limit");
const { sendError } = require("../utils/response");
const { options } = require("../routes/class");

const allowedOrigins = (
  process.env.CORS_ORIGINS || "http://localhost:5173"
).split.map((origin) => origin.trim());

const createLimiter = (options) =>
  rateLimit({
    standarHeaders: "draft-8",
    legacyHeader: false,
    handler: (req, res) =>
      sendError(res, 429, "Too many request, please try again later"),
    ...options,
  });

const apiLimiter = createLimiter({ windowMS: 60 * 1000, Limit: 100 });

const loginLimiter = createLimiter({
  windowMS: 15 * 60 * 1000,
  Limit: 5,
  skipSuccesfulRequests: true,
  requestWasSuccessful: (req, res) => res.statusCode !== 401,
});

module.exports = {
  securityHeaders: helmet(),
  corsPolicy: cors({ origin: allowedOrigins }),
  apiLimiter,
  loginLimiter,
};
