const express = require("express");
const router = express.Router();

const controllerStudent = require("../controllers/student");
const { validateRequest } = require("../middlewares/validate");
const {
  studentIdParam,
  studentQuery,
  studentBody,
  checkStudentExists,
} = require("../middlewares/validations/student");
const { authenticate, authorize } = require("../middlewares/auth");

const validateId = [
  validateRequest(studentIdParam, "params"),
  checkStudentExists,
];
const validateBody = validateRequest(studentBody, "body");

router.use(authenticate);

router.get(
  "/",
  authorize("admin", "mentor"),
  validateRequest(studentQuery, "query"),
  controllerStudent.getAll,
);
router.post("/", authorize("admin"), validateBody, controllerStudent.store);
router.get(
  "/:id",
  authorize("admin", "mentor"),
  validateId,
  controllerStudent.getById,
);
router.put(
  "/:id",
  authorize("admin"),
  validateId,
  validateBody,
  controllerStudent.update,
);
router.delete(
  "/:id",
  authorize("admin"),
  validateId,
  controllerStudent.destroy,
);

module.exports = router;
