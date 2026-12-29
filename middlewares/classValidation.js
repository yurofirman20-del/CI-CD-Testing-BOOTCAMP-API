const { res_error } = require ("./response");

const validateMentorId = (res, mentor_id) =>{
    if(!Number.isInteger(mentor_id) || mentor_id <= 0){
    return res
        .status(400)
        .json(res_error([], 400, "Mentor Id Must be a Possitive integer"))
}
}

module.exports = {validateMentorId}