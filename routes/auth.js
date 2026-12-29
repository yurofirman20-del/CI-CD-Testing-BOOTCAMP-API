const express = require("express")
const { registration, login } = require("../controllers/auth");
const { authBody, checkConfirmPassword, checkUniqueEmail, authLoginBody, checkEmail } = require("../middlewares/validations/auth");
const { validateRequest } = require("../middlewares/validate");
const router = express.Router()

const validateBody = [validateRequest(authBody, "body"), checkConfirmPassword, checkUniqueEmail];
const validateLogin = [validateRequest(authLoginBody,"body"), checkEmail]



router.post("/register", validateBody, registration)
router.post("/login", validateLogin, login)


module.exports = router