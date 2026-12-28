require('dotenv').config()

const User = require('../models/user')
const jwt = require('jsonwebtoken')

const authentication = async (req,res,next)=>{
    const { authorization } = req.headers

    if(!authorization){
        return res.status(401).json({error: "You are not Authorized"})
    }

    const token = authorization.split(' ')[1]

    try {
        const {_id} = jwt.verify(token,process.env.COOKIE_SIGNATURE)
        req.user = await User.findOne({_id}).select({_id})
        next()

    } catch (error) {
        return res.status(401).json({error: "You are not an Authorized user"})
    }
}

module.exports = authentication