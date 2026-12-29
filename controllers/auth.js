const bcrypt = require("bcrypt");
const { Model } = require("sequelize");
const ModelUser = require("../models/user");
const { sendSuccess } = require("../utils/response");
const jwt = require("jsonwebtoken");
require('dotenv').config({ quiet: true });

const registration = async (req, res)=>{
    const{ full_name, email, password} = req.validated.body;
    
    const hash_password = await bcrypt.hash(password, 10)

    const data = ModelUser.create({
        full_name: full_name,
        email: email,
        password: hash_password,
    })
    
 sendSuccess(res, data, "User sudah di buat", 201)
}

const login = async (req,res)=>{
    const token = jwt.sign({ id: res.data.user_id}, process.env.JWT_SECRET, {
        expiresIn : "1h"
    })
    const data = {
        token: token,
    }
    sendSuccess(res, data, "SUdah LOGIN MASE", 200)
}


module.exports = {
    registration,
    login
}
// const check_password = await bcrypt.compare(
//     password, "$2b$10$ZiW4VWoCusAYXzoQ8sqs.ex3uun6bhAHAFCSwIg8se5g6mdLerpZC"
// )
// const full_name = req.body.full_name
// const email = req.body.email;
// const password = req.body.password;