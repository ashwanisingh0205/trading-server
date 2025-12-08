import User from "../../models/User.js";
import { BadRequestError, NotFoundError, UnauthenticatedError } from "../../errors/index.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { StatusCodes } from "http-status-codes";

dotenv.config();

const register=async(req,res)=>{
    const {email,password,register_token}=req.body;
    if(!email || !password || !register_token){
        throw new BadRequestError("Email, password and register_token are required");
    }
    const user=await User.findOne({email});
    if(user){
        throw new BadRequestError("User already exists");
    }
    try {
        // Verify register token first
        const payload=jwt.verify(register_token,process.env.REGISTER_SECRET);
        // Validate email matches token payload
        if(payload.email !== email){
            throw new BadRequestError("Email does not match register token");
        }
        
        // Create user
        const newUser=await User.create({email,password});
        
        // Generate tokens
        const accessToken=newUser.createAccessToken();
        const refreshToken=newUser.createRefreshToken();
        
        res.status(StatusCodes.CREATED).json({
            message:"User created successfully",
            user:{email:newUser.email,userId:newUser._id},
            tokens:{access_token:accessToken,refresh_token:refreshToken}
        });
    } catch (error) {
        console.error('Register error:', error);
        
        // Handle JWT errors
        if(error.name === 'JsonWebTokenError'){
            throw new BadRequestError("Invalid register token");
        }
        if(error.name === 'TokenExpiredError'){
            throw new BadRequestError("Register token has expired");
        }
        
        // Handle MongoDB duplicate key errors
        if(error.code === 11000){
            throw new BadRequestError("User already exists");
        }
        
        // Handle validation errors from User.create
        if(error.name === 'ValidationError'){
            const errorMessage = Object.values(error.errors).map(err => err.message).join(', ');
            throw new BadRequestError(errorMessage);
        }
        
        // Re-throw our custom errors
        if(error instanceof BadRequestError || error instanceof UnauthenticatedError || error instanceof NotFoundError){
            throw error;
        }
        
        // For any other unexpected errors, throw a more specific message
        throw new BadRequestError(`Failed to register user: ${error.message || 'Unknown error'}`);
    }
} 
const login=async(req,res)=>{
    const {email,password}=req.body;
    if(!email || !password){
        throw new BadRequestError("Email and password are required");
    }
    const user=await User.findOne({email});
    if(!user){
        throw new BadRequestError("User not found");
    }
    const isMatch=await user.comparePassword(password);
    if(!isMatch){
        let message;
        const now = Date.now();
        if(user.blocked_until_password && user.blocked_until_password.getTime() > now){
            const remaining=Math.ceil((user.blocked_until_password.getTime() - now)/(60*1000));
            message=`Account is blocked, try again after ${remaining} minutes`;
        }
        else{
            const remain=3-user.wrong_password_attempts;
            if(remain>0){
                message=`Invalid password, ${remain} attempts left`;
            }else{
                message="Account is blocked, try again after 30 minutes";
            }
        }
        throw new UnauthenticatedError(message);
    }
    const accessToken=user.createAccessToken();
    const refreshToken=user.createRefreshToken();
    let phone_exists=false;
    let login_pin_exists=false;
    if(user.phone_number){
        phone_exists=true;
    }
    if(user.login_pin){
        login_pin_exists=true;
    }
     res.status(StatusCodes.OK).json({message:"Login successful",user:{name:user.name,email:user.email,userId:user._id,phone_exists:phone_exists,login_pin_exists:login_pin_exists},
        tokens:{access_token:accessToken,refresh_token:refreshToken}});

        }

const generateRefreshToken=async(token,refresh_secret,refresh_expiry,access_secret,access_expiry)=>{
    try {
        const payload=jwt.verify(token,refresh_secret);
        const user=await User.findById(payload.userId);
        if(!user){
            throw new UnauthenticatedError("User not found");
        }
        const accessToken=jwt.sign({userId:payload.userId},access_secret,{expiresIn:access_expiry});
        const newRefreshToken=jwt.sign({userId:payload.userId},refresh_secret,{expiresIn:refresh_expiry});
        return {accessToken,newRefreshToken};
    } catch (error) {
        console.log(error);
        throw new UnauthenticatedError("Invalid refresh token");
    }
   }

   const refreshToken=async(req,res)=>{
    const {type,refresh_token}=req.body;
    if(!type || !["app","socket"].includes(type) || !refresh_token){
        throw new BadRequestError("Type and refresh_token are required");
    }
    try {
        let accessToken,newRefreshToken;
        if(type=="socket"){
            ({accessToken,newRefreshToken}=await generateRefreshToken
            (refresh_token,
                process.env.REFRESH_SOCKET_TOKEN_SECRET,
                process.env.REFRESH_SOCKET_TOKEN_EXPIRY,
                process.env.SOCKET_TOKEN_SECRET,
                process.env.SOCKET_TOKEN_EXPIRY))
        }
        else if(type=="app"){
            ({accessToken,newRefreshToken}=await generateRefreshToken
                (refresh_token,
                process.env.REFRESH_TOKEN_SECRET,
                process.env.REFRESH_TOKEN_EXPIRY,
                process.env.JWT_SECRET,
                process.env.ACCESS_TOKEN_EXPIRY))
        }
        else{
            throw new BadRequestError("Invalid type");
        }
        res.status(StatusCodes.OK).json({message:"Token refreshed successfully",tokens:{access_token:accessToken,refresh_token:newRefreshToken}});
    } catch (error) {
        console.log(error);
        throw new UnauthenticatedError("Invalid refresh token");
    }
}

const logout=async(req,res)=>{
        const access_token=req.headers.authorization.split(" ")[1];
        const decoded=jwt.decode(access_token,process.env.JWT_SECRET);
        const userID=decoded.userId;
        await User.updateOne({_id:userID},{$unset:{biometricKey:1}});
        res.status(StatusCodes.OK).json({message:"Logout successful"});
    }
  



        export { register,login,refreshToken,logout};



