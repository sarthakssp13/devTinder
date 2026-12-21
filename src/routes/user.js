const express = require('express')
const {userAuth} = require('../auth/userAuth')
const ConnectionRequest = require('../models/connectionRequest')
const User = require('../models/user')


const userRouter = express.Router()
userRouter.get('/user/requests/received',userAuth,async(req,res)=>{
    try {
        const  loggedInUser = req.authorizedUser

        const AllReceivedConnectionRequests = await ConnectionRequest.find({
            toUserId: loggedInUser._id,
            connectionType: "interested"
        }).populate(
            "fromUserId","firstName lastName photoUrl age gender description skills"
        )
        if(!AllReceivedConnectionRequests|| AllReceivedConnectionRequests.length === 0){
            return res.status(404).json({message: "No Connection Request Found"})
        }
        res.status(200).json({
            message: "Connection Requests Found",
            data: AllReceivedConnectionRequests
        })
    } catch (error) {
        res.status(400).json({message: error.message})
    }
})

userRouter.get('/user/connections',userAuth,async(req,res)=>{
    try {
        const loggedInUser = req.authorizedUser

        const allConnections = await ConnectionRequest.find({
            $or: [
                {toUserId: loggedInUser, connectionType: "accepted"},
                {fromUserId: loggedInUser, connectionType: "accepted"}
            ]
        })
        .populate("toUserId","firstName lastName photoUrl age gender description skills")
        .populate("fromUserId","firstName lastName photoUrl age gender description skills")

        if(!allConnections|| allConnections.length === 0){
            return res.status(400).json({message: "No Connections Found"})
        }

        const data = allConnections.map((connection)=>{
            if(connection.fromUserId._id.toString() === loggedInUser._id.toString()){
                return connection.toUserId
            }
            else
                return connection.fromUserId
        })

        res.status(200).json({
            message: "Connections Found",
            data: data
        })
        
    } catch (error) {
        res.status(400).json({
            message: error.message
        })
    }
})

userRouter.get('/user/feed',userAuth,async(req,res)=>{
    try {
        const loggedInUser = req.authorizedUser
        const page = parseInt(req.query.page) || 1
        let limit = parseInt(req.query.limit) || 10
        limit = limit>50 ? 50 : limit
        const skip = (page - 1)*limit

        const hideUserConnections = await ConnectionRequest.find({
            $or:[
                {fromUserId: loggedInUser._id},
                {toUserId: loggedInUser._id}
            ]
        }).select('fromUserId toUserId')

        const hideUsersfromFeedSet = new Set()
        hideUserConnections.forEach((connection)=>{
            hideUsersfromFeedSet.add(connection.fromUserId)
            hideUsersfromFeedSet.add(connection.toUserId)
        })

        const hideUsersfromFeed = await User.find({
            $and: [
                {_id: {$nin: Array.from(hideUsersfromFeedSet)}},
                {_id: {$ne: loggedInUser._id}}
            ]
        })
        .skip(skip)
        .limit(limit)

        res.status(200).json({
            message: "Your feed",
            data: hideUsersfromFeed
        })

    } catch (error) {
        res.status(400).json({message: error.message})
    }
})


module.exports = userRouter

