const jwt = require("jsonwebtoken");
const { sendError } = require("../utils/response");
const { all } = require("../routes/class");

//cewk token jwt saja (autentikasi), tanpa cek role
// client wajib kirim header: Autorizitation: baarer <Token>

const authenticate = (req, res, next) => {
  const [schema, token] = (req.headers.authorization ?? "").split(" ");

  if (schema !== "Bearer" || !token) {
    return sendError(res, 401, "Token Harus Ada");
  }

  try {
    //play saat login
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    const message =
      error.name === "TokenExpiredError" ? "Token Expired" : "Invalid token";
    return sendError(res, 401, message);
  }
};

//cek role admin atau bukan

const authorize =
  (...allowNull) =>
  (req, res, next) => {
    if (!req.user || !allowNull.includes(req.user.role)) {
      return sendError(res, 403, "Gak ada Akeses Buat Kesini");
    }
    next();
  };

module.exports = { authenticate, authorize };
