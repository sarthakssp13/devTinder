const express = require('express')
const bcrypt = require('bcrypt')
const User = require('../models/user')
const { validateSignupData } = require('../utilities/signupValidation')
const authRouter = express.Router()

authRouter.post('/signup', async(req,res)=>{
     try{
            validateSignupData(req);
    
            const {firstName, lastName, emailId, password} = req.body
    
            const passwordHash = await bcrypt.hash(password,10)
    
            const userObj = User({
                firstName,
                lastName,
                emailId,
                password: passwordHash,
            })
            
            const savedUser = await userObj.save()
            const token = await savedUser.getJwtToken()
            res.cookie('token',token)

            res.send({
                message: "Signed up successfully",
                data: savedUser
            })
        }
        catch(err){
            res.status(400).send("Error saving userdata: "+ err.message);
        }
})

authRouter.post('/login', async (req,res)=>{
    const {emailId,password} = req.body
    try{
        let user = await User.findOne({emailId: emailId})
        if(!user){
            res.status(401).json({"ERROR": "Invalid Credentials"})
        }
        let isValidPass =  await user.isPasswordValid(password)
        if(!isValidPass){
            res.status(401).json({"ERROR": "Invalid Credentials"})
        }
        const token = await user.getJwtToken()
        res.cookie('token',token)
        res.send({data: user})
    }
    catch(err){
        res.send(err.message)
    }
    
})

authRouter.post('/logout', async(req,res)=>{
    res.cookie("token",null,{expires: new Date(Date.now())})
    res.send("Logged Out successfully.")
})


module.exports = authRouter