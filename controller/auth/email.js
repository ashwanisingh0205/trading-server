import User from "../../models/User";
import Otp from "../../models/Otp";
import { BadRequestError, NotFoundError, UnauthenticatedError } from "../../errors/index.js";
import { GenerateOtp } from "../../services/mailSender.js";

const checkEmail=async(req,res)=>{
    const {email}=req.body;
    if(!email){
        throw new BadRequestError("Email is required");
    }
    const user=await User.findOne({email});
    let exist=true;
    if(!user){
        const otp=await GenerateOtp();
        const payload={email,otp,otp_type:'email'};
        await Otp.create(payload);
        exist=false;
        
    }
    res.status(StatusCodes.OK).json({exist});
}
export {checkEmail};