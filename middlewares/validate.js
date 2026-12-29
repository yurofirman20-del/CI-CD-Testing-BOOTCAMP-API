const { validate } = require("../utils/validator");
const { sendError } = require("../utils/response");

/**
 * Middleware validasi generik.
 *
 *   router.post("/", validateRequest(schema), controller.store);
 *   router.get("/:id", validateRequest(idSchema, "params"), controller.getById);
 *
 * Kalau valid, nilai yang sudah di-cast disimpan di req.validated[source]
 * (Express 5: req.query bersifat read-only, jadi tidak ditimpa langsung).
 */
const validateRequest =
  (schema, source = "body") =>
  async (req, res, next) => {
    const { errors, values } = await validate(req[source] ?? {}, schema, {
      req,
    });
    console.log(req, "req")
    console.log(errors, "error")

    if (errors.length > 0) {
      return sendError(res, 400, errors[0].message, errors);
    }

    req.validated = { ...req.validated, [source]: values };
    next();
  };

module.exports = { validateRequest };
