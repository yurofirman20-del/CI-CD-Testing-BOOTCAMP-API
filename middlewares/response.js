const res_success = (data, code, message) => {
    return {
        code: code,
        message: message,
        data: data,
    }
}

const res_error = (data = [], code, message) =>{
    return {
        code: code,
        message: message,
        data: data,
    }
}

module.exports = {res_success, res_error}