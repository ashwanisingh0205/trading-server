import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { MailSender } from "../services/mailSender.js";


export const otpSchema=new mongoose.Schema({
    email:{
        type:String,
        required:true
    },
    otp:{
        type:String,
        required:true
    },
    otp_type:{
        type:String,
        enum:['phone','email','reset_password','reset_pin'],
        required:true
    },
    createdAt:{
        type:Date,
        default:Date.now,
        expires:5*60,
    }
})

otpSchema.pre('save',async function(next){
    if(this.isNew){
        const salt=await bcrypt.genSalt(10);
         await sendVerificationEmail(this.email,this.otp,this.otp_type).catch('error sending verification email');
        this.otp=await bcrypt.hash(this.otp,salt); 
    }
    next();
})

otpSchema.methods.compareOTP=async function(enteredOtp){
    return await bcrypt.compare(enteredOtp,this.otp);    
    }
const sendVerificationEmail=async (email,otp,otp_type)=>{
    try {
      await MailSender(email,otp,otp_type);
      
        
    } catch (error) {
        console.log(error);
        throw error;
    }
    
}

const Otp=mongoose.model("Otp",otpSchema);

export default Otp;
