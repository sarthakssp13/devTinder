const express = require('express');
const { connectToDb } = require('./config/database')
const cookieParser = require('cookie-parser')
const authRouter = require('./routes/authentication')
const profileRouter = require('./routes/profile')
const connectionRequestRouter = require('./routes/connectionRequest')
const userRouter = require('./routes/user')
const cors = require('cors')

const app = express();
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}))
app.use(express.json());
app.use(cookieParser())

app.use('/',authRouter)
app.use('/',profileRouter)
app.use('/',connectionRequestRouter)
app.use('/',userRouter)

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
