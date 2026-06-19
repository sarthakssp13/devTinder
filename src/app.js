const express = require('express');
const { connectToDb } = require('./config/database')
const app = express();
const User = require('./models/user')
const { validateSignupData } = require('./utilities/signupValidation')
const bcrypt = require('bcrypt');
const user = require('./models/user');
const cookieParser = require('cookie-parser')
const jwt = require('jsonwebtoken')
const {userAuth} = require('./auth/userAuth')

app.use(express.json());
app.use(cookieParser())

app.post("/signup", async(req,res)=>{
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
    try{
        await userObj.save()
        res.send("Saved userdata successfully");
    }
    catch(err){
        res.status(400).send("Error saving userdata: "+ err.message);
    }
    
})

app.post('/login', async (req,res)=>{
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

app.get('/user',userAuth, async(req,res)=>{
    try{
        const user = req.authorizedUser
        res.send(user)
    }
    catch{
        res.send("Some Error has occured!")
    }
})

app.get('/feed', async (req,res)=>{
    try {
        let usersFound = await User.find({})
        res.send(usersFound)
    }
    catch(err) {
        res.send("Some Error has occured: "+err.message)
    }
})

app.delete('/deleteuser',async (req,res)=>{
    try{
        await User.findByIdAndDelete(req.body.userId)
        res.send("User Deleted Successfully")
    }
    catch{
      res.send("Something Went Wrong!") 
    }
})

app.patch('/updateuser/:userId',async (req,res)=>{
    const userId = req?.params?.userId;
    try{
        const ALLOWED_FIELDS = ["firstName","lastName","age","gender","skills","photoUrl","password","description"]
        const isUpdateAllowed = Object.keys(req.body).every((key)=>{
            return ALLOWED_FIELDS.includes(key)
        })
        if (!isUpdateAllowed)
            res.send("Update Not Allowed! Please check the data fields")
        else{
            const user = await User.findByIdAndUpdate(userId,req.body,{new:true,runValidators: true})
            res.send("User Updated Successfully: ")
        }
    }
    catch(err){
      res.send("Something Went Wrong: "+err.message) 
    }
})

app.patch('/updateuser2',async (req,res)=>{
     try{
        const user = await User.findOneAndUpdate({emailId: req.body.emailId},req.body,{new:true,select: "-__v",runValidators: true})
        console.log(user)
        res.send("User Updated Successfully: "+user.firstName)
    }
    catch(err){
      res.send("Something Went Wrong: "+err.message) 
    }
})

connectToDb()
.then(()=>{
    console.log("Successfully Connected to MongoDb Database")
    app.listen(3000, ()=>{
        console.log("Listening on port 3000")
    });
})
.catch(()=>{
    console.log("Error while connecting to MongoDb Database")
})
