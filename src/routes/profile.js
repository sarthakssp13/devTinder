const express = require('express')
const {userAuth,} = require('../auth/userAuth')
const User = require('../models/user')
const {validateProfileUpdateData} = require('../utilities/signupValidation')

const profileRouter = express.Router()

profileRouter.get('/profile/view',userAuth, async(req,res)=>{
    try{
        const user = req.authorizedUser
        res.json({data: user})
    }
    catch{
        res.send("Some Error has occured!")
    }
})

profileRouter.patch('/profile/edit',userAuth,async (req,res)=>{
    
    try{
        const user = req.authorizedUser
        const userId = req.authorizedUser._id
        const isUpdateAllowed = validateProfileUpdateData(req)
        if (!isUpdateAllowed)
            res.send("Update Not Allowed! Please check the data fields")
        else{
            const user = await User.findByIdAndUpdate(userId,req.body,{new:true,runValidators: true})
            res.json({
                message: `Dear user ${req.authorizedUser.firstName}. Your Details have been updated. Pease find the new details`,
                data: user
            })
        }
    }
    catch(err){
      res.send("Something Went Wrong: "+err.message)
    }
})

module.exports = profileRouter