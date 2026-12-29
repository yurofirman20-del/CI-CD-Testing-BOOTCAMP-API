const formatResponse = (code, message, data) => ({code, message, data})


const sendSuccess = (res, data, message = "Success", code = 200) =>
    res.status(code).json(formatResponse(code, message, data))


const sendError = (res, code, message, errors = []) =>
    res.status(code).json(formatResponse(code, message, errors))

module.exports = {formatResponse, sendSuccess, sendError }