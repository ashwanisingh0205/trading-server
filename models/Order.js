import mongoose from "mongoose";

export const orderSchema=new mongoose.Schema({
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
    type:{
        type:String,
        enum:['buy','sell'],
        required:true
    },
    timestamp:{
        type:Date,
        default:Date.now
    },
    remainingBalance:{
        type:Number,
        required:true,
        set:function(value){
            return this.parseFloat(value.toFixed(2)); //tofixed=number ko string me and then parsefloat string ko number mein
        }

    }
})

const Order=mongoose.model('Order',orderSchema);

export default Order;