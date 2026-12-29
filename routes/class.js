const express = require("express");
const router = express.Router();

const controllerClass = require("../controllers/class");
const { validateRequest } = require("../middlewares/validate");
const {
  classIdParam,
  classQuery,
  classBody,
  checkPriceRange,
  checkClassExists,
  checkMentorExist,
} = require("../middlewares/validations/class");
const { authenticate, authorize } = require("../middlewares/auth");

const validateId = [validateRequest(classIdParam, "params"), checkClassExists];
const validateBody = [validateRequest(classBody, "body"), checkMentorExist];

router.get(
  "/",
  authenticate,
  [validateRequest(classQuery, "query"), checkPriceRange],
  controllerClass.getAll,
);

router.post(
  "/",
  authenticate,
  authorize("admin"),
  validateBody,
  controllerClass.store,
);
router.get("/:id", validateId, controllerClass.getById);
router.put("/:id", authenticate, authorize, validateId, controllerClass.update);
router.delete(
  "/:id",
  authenticate,
  authorize,
  validateId,
  controllerClass.destroy,
);

module.exports = router;
