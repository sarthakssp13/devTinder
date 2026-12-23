const express = require('express')
const {userAuth} = require('../auth/userAuth')
const ConnectionRequest = require('../models/connectionRequest')
const User = require('../models/user')
const sendEmail = require('../utilities/sendEmail')

const connectionRequestRouter = express.Router()

connectionRequestRouter.post('/request/send/:status/:toUserId',userAuth,async(req,res)=>{
    try{
        const fromUserId = req.authorizedUser._id
        const toUserId = req.params.toUserId
        const connectionType = req.params.status

        const isUserExist = await User.findOne({_id: toUserId})

        if(!isUserExist || toUserId===fromUserId){
            throw new Error("Not a valid User ID")
        }

        const validConnectionTypes = ["ignored","interested"]
        const isValidConnectionType = validConnectionTypes.includes(connectionType)
        if(!isValidConnectionType){
            throw new Error("Not a valid Connection Type")
        }

        const isConnectionRequestExist = await ConnectionRequest.findOne({
            $or:[{fromUserId,toUserId},{fromUserId:toUserId,toUserId:fromUserId}]
        })
        if(isConnectionRequestExist){
            throw new Error("Connection already exists")
        }

        const connectionRequest = ConnectionRequest({
            fromUserId,
            toUserId,
            connectionType
        })
        await connectionRequest.save()

        console.log("Before sending email")
        const emailResponse = await sendEmail.run()
        console.log(emailResponse)

        res.send("Connection Request Sent Successfully")
    }
    catch(e){
        res.send(e.message)
    }
})

connectionRequestRouter.post('/request/review/:status/:requestId',userAuth,async(req,res)=>{
    try {
        const loggedInUser = req.authorizedUser
        const requestId = req.params.requestId
        const status = req.params.status
        
        const allowedStatusTypes = ["rejected","accepted"]
        if(!allowedStatusTypes.includes(status)){
            return res.status(400).json({message: "Not a valid Connection Type"})
        }

        const receivedConnectionRequest = await ConnectionRequest.findOne({
            _id: requestId,
            toUserId: loggedInUser._id,
            connectionType: "interested"
        })
        if(!receivedConnectionRequest){
            return res.status(404).json({message: "Connection Request not Found"})
        }

        receivedConnectionRequest.connectionType = status
        const data = await receivedConnectionRequest.save()
        res.status(200).json({message: `Connection Request was ${status}`,data})
    } catch (error) {
        res.status(400).json({message: error.message})
    }
})

module.exports = connectionRequestRouter