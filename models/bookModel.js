// import mongoose
const mongoose=require("mongoose")

// create schema
const bookSchema=new mongoose.Schema({
    title:{
        type:String,
        required:true
    },
    imgUrl:{
        type:String,
        required:true
    },
    price:{
        type:Number,
        required:true
    },
    category:{
        type:String,
        required:true
    },
    brought:{
        type:String,
        default:''
    },
    abstract:{
        type:String,
        default:''
    },
})

const books=mongoose.model("books",bookSchema)

module.exports=books

