import User from "../../models/User.js";
import Otp from "../../models/Otp.js";
import {
  BadRequestError,
  NotFoundError,
  UnauthenticatedError,
} from "../../errors/index.js";
import { StatusCodes } from "http-status-codes";
import { GenerateOtp } from "../../services/mailSender.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
dotenv.config();

const verifyOtp = async (req, res) => {
  const { email, otp, otp_type, data } = req.body;
  if (!email || !otp || !otp_type) {
    throw new BadRequestError("Email, otp, and otp_type are required");
  }
  if (otp_type !== "email" && !data) {
    throw new BadRequestError("Data is required for non-email OTP verification");
  }
  const otpData = await Otp.findOne({ email, otp_type })
    .sort({ createdAt: -1 })
    .limit(1);
  if (!otpData) {
    throw new BadRequestError("Invalid otp");
  }
  const isMatch = await otpData.compareOTP(otp);
  if (!isMatch) {
    throw new BadRequestError("Invalid otp");
  }
  await Otp.findByIdAndDelete(otpData._id);

  switch (otp_type) {
    case "phone":
      await User.findOneAndUpdate({ email }, { phone_number: data });
      break;
    case "email":
      break;
    case "reset_pin":
      if (!data || data.length !== 4) {
        throw new BadRequestError("Invalid pin");
      }
      await User.updatePIN({ email, newPIN: data });
      break;
    case "reset_password":
      await User.updatePassword({ email, newPassword: data });
      break;
    default:
      throw new BadRequestError("Invalid otp type");
  }
  const user = await User.findOne({ email });

  if (otp_type === "email" && !user) {
    const register_token = jwt.sign({ email }, process.env.REGISTER_SECRET, {
      expiresIn: process.env.REGISTER_SECRET_EXPIRY,
    });
    return res.status(StatusCodes.OK).json({ 
      message: "OTP verified successfully", 
      register_token 
    });
  }
  res.status(StatusCodes.OK).json({ message: "OTP verified successfully" });
};

const sendOtp = async (req, res) => {
  const { email, otp_type } = req.body;
  if (!email || !otp_type) {
    throw new BadRequestError("Email and otp_type are required");
  }
  const user = await User.findOne({ email });
  if (!user) {
    throw new BadRequestError("User already exists");
  }
  if (otp_type == "email" && user) {
    throw new BadRequestError("User already exists");
  }
  if (otp_type == "phone" && user.phone_number) {
    throw new BadRequestError("Phone number already exists");
  }

  const otp = GenerateOtp(); // GenerateOtp is synchronous, no await needed
  const payload = { email, otp, otp_type };
  await Otp.create(payload);
  res.status(StatusCodes.OK).json({ message: "OTP sent successfully", otp });
};

export { verifyOtp, sendOtp };
