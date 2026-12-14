const mongoose = require('mongoose')

const connectionRequestSchema = new mongoose.Schema(
    {
        fromUserId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "User"
        },
        toUserId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "User"
        },
        connectionType: {
            type: String,
            enum: ["ignored","interested","accepted","rejected"]
        }
    },
    {
        timestamps: true
    }
)

connectionRequestSchema.pre("save", function(){
    const connectionRequest = this
    if (connectionRequest.toUserId.equals(connectionRequest.fromUserId)){
        throw new Error("Cannot send connection Request to yourself")
    }
})

connectionRequestSchema.index({fromUserId:1,toUserId:1})

module.exports = mongoose.model("ConnectionRequest",connectionRequestSchema)