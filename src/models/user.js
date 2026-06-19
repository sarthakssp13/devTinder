const mongoose = require('mongoose')
const validator = require('validator')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
    firstName: { 
        type: String, 
        required: true,
        minLength: 3,
        maxLength: 30
    },
    lastName: {
        type: String, 
        required: true,
        minLength: 3,
        maxLength: 30
    },
    emailId: { 
        type: String, 
        required: true, 
        unique: true,
        trim: true,
        lowercase: true,
        validate(value){
            if (!validator.isEmail(value))
                throw new Error("Invalid Email ID: "+value)
        }
    },
    password: { 
        type: String, 
        required: true,
        minLength: 8,
        validate(value){
            if(!validator.isStrongPassword(value))
                throw new Error("Password Strength is weak. Please include atlease 1 uppercase, lowercase, digit and a symbol.")
        }
    },
    age: {type: Number, min: 18},
    gender: {
        type: String,
        validate(value){
            if(!["male","female","others"].includes(value))
                throw new Error("Invalid gender!")
        }
    },
    photoUrl: {
        type: String,
        default: "https://cdn-icons-png.flaticon.com/512/709/709722.png",
        validate(value){
            if (!validator.isURL(value))
                throw new Error("Not a valid URL: "+value)
        }
    },
    skills:{
        type: [String],
    },
    description: {
        type: String,
        default: "Say something about yourself...",
        maxLength: 1000
    }
},
{
    timestamps: true
})
userSchema.methods.getJwtToken =  async function(){
    const token = jwt.sign({_id: this._id},'$ecret@keY',{expiresIn: '7d'})
    console.log(token)
    return token
}
userSchema.methods.isPasswordValid = async function(userInputPassword){
    const isPassValid = await bcrypt.compare(userInputPassword,this.password)
    return isPassValid
}
module.exports = mongoose.model("User",userSchema);