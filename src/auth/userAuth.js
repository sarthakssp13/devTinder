const jwt = require('jsonwebtoken')
const User = require('../models/user')

const userAuth = async (req,res,next)=>{
    try{
        if(!req.cookies.token){
            return res.status(401).send("Unauthorized Access. Please Login")
        }
        const tokenData = await jwt.verify(req.cookies.token,process.env.JWT_SECRET)
        const userId = tokenData._id
        const user = await User.findById(userId)
        if(!user){
            throw new Error("User Not Found")
        }
        req.authorizedUser = user
        next()
    }
    catch(err){
        res.status(400).send("ERROR: "+err.message)
    }

}

module.exports = {userAuth}