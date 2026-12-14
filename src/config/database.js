const mongoose = require('mongoose')

const connectToDb = async ()=>{
    await mongoose.connect('mongodb+srv://sarthakssp13:sarthakssp13@namestenode.nay3zxz.mongodb.net/devTinder?appName=NamesteNode')
}

module.exports={connectToDb}

