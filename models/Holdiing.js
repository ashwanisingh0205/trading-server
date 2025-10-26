import mongoose from "mongoose";

export const holdingSchema=new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true
    },
    stock:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Stock',
        required:true
    },
    quantity:{
        type:Number,
        required:true
    },
    price:{
        type:Number,
        required:true
    },
  
})

const Holding=mongoose.model('Holding',holdingSchema);

export default Holding;