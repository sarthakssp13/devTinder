const validator = require('validator')

function validateSignupData (req) {
    const firstName = req.body.firstName || '';
    if(!firstName) {
        throw new Error("Please Enter First Name")
    }
    if(firstName.length<3 || firstName.length>30) {
        throw new Error("First Name length should be 3-30 characters")
    }
    if(!validator.isEmail(req.body.emailId.trim().toLowerCase())){
        throw new Error("Please Enter a valid Email ID")
    }
    if(!validator.isStrongPassword(req.body.password)){
        throw new Error("Password Strength is weak. Please include atlease 1 uppercase, lowercase, digit and a symbol.")
    }
}

module.exports = {validateSignupData}