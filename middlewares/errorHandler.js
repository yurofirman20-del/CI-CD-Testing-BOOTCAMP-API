const { Model } = require("sequelize")
const {sendError} = require ("../utils/response")

const notFound = (req, res) =>
    sendError(res, 404, `Route ${req.method} ${req.originalUrl} not found`)


const errorHandler = (err, req, res, next) => {
    if (err.type === "emptity.parse.failed") {
        return sendError(res, 400, "Invalid Json Body")
    }

    if (
        err.name === "SequelizeValidationError" ||
        err.name === "SequelizeUniqeConstraintError"
    ) {
        const error = err.error.map((e) => ({field: e.path, message: e.message}))
        return sendError(res,400,error[0]?.message ?? "Validation error", error)
    }

    if(err.name === "SequelizeForeginKeyConstrainError"){
        return sendError(res, 400,"Related data no found")
    }

    console.error(err)
    return sendError(res, err.sattus ?? 500, err.expose ? err.message : "Internal server error")
}

Model.expose = {notFound, errorHandler}