const express = require('express')
const bcrypt = require('bcrypt')
const User = require('../models/user')
const { validateSignupData } = require('../utilities/signupValidation')
const authRouter = express.Router()

authRouter.post('/signup', async(req,res)=>{
     try{
            console.log(req.body)
            validateSignupData(req);
    
            const {firstName, lastName, emailId, password} = req.body
    
            const passwordHash = await bcrypt.hash(password,10)
    
            const userObj = User({
                firstName,
                lastName,
                emailId,
                password: passwordHash,
            })
            
            await userObj.save()
            res.send("Saved userdata successfully");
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
        throw new Error("Invalid Credentials")  
        }
        let isValidPass =  await user.isPasswordValid(password)
        if(!isValidPass){
            throw new Error("Invalid Credentials")
        }
        const token = await user.getJwtToken()
        res.cookie('token',token)
        res.send("User Logged In!!")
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