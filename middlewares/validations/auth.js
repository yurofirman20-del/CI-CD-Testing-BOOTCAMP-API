const ModelUser = require("../../models/user");
const { sendError } = require("../../utils/response");
const { rules } = require("../../utils/validator")

const bcrypt = require ("bcrypt")

const authBody = {
    full_name: {
        label: "Full Name",
        rules: ["required", "string", rules.maxLength(255)]
    },
    email: {
        label: "Category",
        rules: ["required", "string", rules.maxLength(255)]
    },
    password: {
        label: "Password",
        rules: ["required", "string"],
    },
    confirm_password: {
        label: "Confirm Password",
        rules: ["required", "string"]
    }
}

const authLoginBody = {
    email :{
        label: "Category",
        rules: ["required", "string"]
    },
    password: {label: "Password", rules:["required", "string"]}
}

const checkConfirmPassword = async (req, res, next) => {
  const password = req.body.password
  const confirm_password = req.body.confirm_password
  if (password != confirm_password) {
    return sendError(res, 404, "Password and Confirm Password are not match");
  }
  next();
};

const checkUniqueEmail = async (req,res,next) =>{
    const email = req.body.email
    const checkEmail= await ModelUser.findAll({
        where:{
            email: email,
        }
    })

    console.log(checkEmail, "Check email")
    if (checkEmail.length>0){
        return sendError(res,404, "Email sama Coy")
    }
    next()
}

const checkEmail = async (req,res,next) =>{
    const email = req.body.email
    const password = req.body.password
    const checkEmail= await ModelUser.findOne({
        where:{
            email: email,
        }
    })

    if(!checkEmail) {
        return sendError(res, 404, "Email atau Password salah Bro!!")
    }
    const checkPassword = await bcrypt.compare(password, checkEmail.password)

    if(!checkPassword){
        return sendError(res, 404, "Email atau Password salah Bro!")
    }
res.data = checkEmail
next()
}

module.exports = { authBody, checkConfirmPassword, checkUniqueEmail, authLoginBody, checkEmail }