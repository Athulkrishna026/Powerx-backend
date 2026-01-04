
// import mongoose
const mongoose=require("mongoose")

// create schema
const userSchema=new mongoose.Schema({
    username:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true
    },
    password:{
        type:String,
        required:true
    },
    profile:{
        type:String
    },
    address:{
        type:String,
        required:true
    },
    mob:{
        type:Number,
        required:true
    },
    aadhar:{
        type:Number,
        required:true
    },
    bio:{
        type:String,
        default:"user"
    }
})

// create modal
const users=mongoose.model("users",userSchema)

module.exports=users