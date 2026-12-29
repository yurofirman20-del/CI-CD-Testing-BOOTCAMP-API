require("dotenv").config({ quiet: true });

const MIN_SECRET_LENGTH = 32;

const checkEnv = () => {
  const require = ["DB_HOST", "DB_USER", "DB_NAME", "JWT_SECRET"];
  const missing = require.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(`Env belum diisi: ${missing.join(", ")}`);
  }
  if (process.env.JWT_SECRET.length < MIN_SECRET_LENGTH) {
    throw new Error(`JWT_SECRET minimal ${MIN_SECRET_LENGTH} karakter`);
  }
};

module.exports = { checkEnv };
