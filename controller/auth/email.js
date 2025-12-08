import User from "../../models/User.js";
import Otp from "../../models/Otp.js";
import { BadRequestError } from "../../errors/index.js";
import { GenerateOtp } from "../../services/mailSender.js";
import { StatusCodes } from "http-status-codes";

const checkEmail=async(req,res)=>{
    const {email}=req.body;
    if(!email){
        throw new BadRequestError("Email is required");
    }
    
    const user=await User.findOne({email});
    let isExist=true;
    
    if(!user){
        const otp= await GenerateOtp(); // Remove await - GenerateOtp is synchronous
        const payload={email,otp,otp_type:'email'};
        await Otp.create(payload);
        
        isExist=false;
    }
    res.status(StatusCodes.OK).json({isExist});
}
export {checkEmail};