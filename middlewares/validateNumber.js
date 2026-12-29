const { res_error } = require ("./response");

const isPositiveNumber = (res, params, name) =>{
    if(!Number.isInteger(params) || params <= 0){
    return res
        .status(400)
        .json(res_error([], 400, `${name} must be non-negative integer`))
}
};

module.exports = { isPositiveNumber }