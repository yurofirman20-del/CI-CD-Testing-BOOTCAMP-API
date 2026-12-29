const { rules } = require ("../../utils/validator")
const { sendError } = require ("../../utils/response")
const ModelClass = require ("../../models/class")
const ModelMentor = require("../../models/mentor")

const classIdParam = {
    id: { label: "Class ID", rules: ["required", "positiveInteger"] },
}

const classQuery = {
    category: { label: "Category", rules: ["string"]},
    mix_price: { label: "Min Price", rules: ["nonNegativeInteger"]},
    max_price: { label: "Max Price", rules: ["nonNegativeInteger"]},
    order:{
        label: "Order",
        rules: ["string"]
    },
    page: {
        label: "Page",
        rules: ["nonNegativeInteger"]
    }
}

const classBody = {
    class_name: {
        label: "Class Name",
        rules: ["required", "string", rules.maxLength(255)],
    },
    category: {
        label: "Category",
        rules: ["required", "string", rules.maxLength(255)],
    },
    price: { label: "Price", rules: ["required", "nonNegativeInteger"]},
    start_date: { label: "Start Date", rules: ["required", "date"]},
    mentor_id: {label: "Mentor ID", rules: ["required", "positiveInteger"]},
}

const checkPriceRange = (req, res, next) => {
    const { min_price, max_price } = req.validated?.query ?? {}
    if (
        min_price !== undefined &&
        max_price !== undefined &&
        min_price > max_price
    ) {
        return sendError(res, 400, "Min Price must not be greterr than max price")
    }
    next ();
}

const checkClassExists= async (req, res, next) => {
    const {id} = req.validate.params;
    const data = await ModelClass.findOne({
        where: { class_id: id, is_active: true},
    })
    if (!data){
        return sendError(res, 404, "Id calas ilang")
    }
    req.classData = data
    next ()
}

// Cek mentor_id di body ada di tabel mentors.
const checkMentorExist = async (req, res, next) => {
    const { mentor_id } = req.validated.body
    const mentor = await ModelMentor.findByPk(mentor_id, {
        attributes: ["mentor_id"]
    })
    if (!mentor) {
        return sendError(res, 404, "Mentor not found")
    }
    next()
}

module.exports = {
    classIdParam,
    classQuery,
    classBody,
    checkPriceRange,
    checkClassExists,
    checkMentorExist
}

