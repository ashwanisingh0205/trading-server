import User from "../../models/User.js";
import { StatusCodes } from "http-status-codes";
import jwt from "jsonwebtoken";
import {
  BadRequestError,
  NotFoundError,
  UnauthenticatedError,
} from "../../errors/index.js";
import bcrypt from "bcryptjs";

const updateProfile = async (req, res) => {
  const { name, email, date_of_birth, phone_number } = req.body;
  const accessToken = req.headers.authorization.split(" ")[1];
  const decoded = jwt.verify(accessToken, process.env.JWT_SECRET);
  const userId = decoded.userId;
  const updateFileds = {};
  if (name) updateFileds.name = name;
  if (email) updateFileds.email = email;
  if (date_of_birth) updateFileds.date_of_birth = date_of_birth;
  if (phone_number) updateFileds.phone_number = phone_number;

  const updatedUser = await User.findByIdAndUpdate(userId, updateFileds, {
    new: true,
    runValidators: true,
    select: "-password -biometricKey -login_pin",
  });
  if (!updatedUser) {
    throw new NotFoundError(`user is not found with this id ${userId}`);
  }
  res.status(StatusCodes.OK).json({ data: updatedUser });
};

const setLoginPinFirst = async (req, res) => {
  const { login_pin } = req.body;
  if (!login_pin || login_pin.length !== 4) {
    throw new BadRequestError("Login pin must be 4 digits");
  }
  const accessToken = req.headers.authorization.split(" ")[1];
  const decoded = jwt.verify(accessToken, process.env.JWT_SECRET);
  const userId = decoded.userId;
  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError(`user is not found with this id ${userId}`);
  }
  if (user.login_pin) {
    throw new BadRequestError("Login pin is already set");
  }
  const salt = await bcrypt.genSalt(10);
  const hashedPin = await bcrypt.hash(login_pin, salt);
  await User.findByIdAndUpdate(
    userId,
     
  );
  const access_token = jwt.sign(
    {
      userId: userId,
    },
    process.env.SOCKET_TOKEN_SECRET,
    { expiresIn: process.env.SOCKET_TOKEN_EXPIRY }
  );
  const refresh_token = jwt.sign(
    {
      userId: userId,
    },
    process.env.REFRESH_SOCKET_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_SOCKET_TOKEN_EXPIRY }
  );

  res.status(StatusCodes.OK).json({
    success: true,
    socket_token: {
      socket_access_token: access_token,
      socket_refresh_token: refresh_token,
    },
  });
};

const verifyPin = async (req, res) => {
  const { login_pin } = req.body;
  if (!login_pin || login_pin.length !== 4) {
    throw new BadRequestError("Login pin must be 4 digits");
  }
  const accessToken = req.headers.authorization.split(" ")[1];
  const decoded = jwt.verify(accessToken, process.env.JWT_SECRET);
  // const userId = req.user.userId;
  const userId = decoded.userId;
  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError(`user is not found with this id ${userId}`);
  }
  if (!user.login_pin) {
    throw new BadRequestError("Login pin is not set");
  }
  const isVerifyingPin = await user.comparePIN(login_pin);
  if (!isVerifyingPin) {
    let message;
    const now = Date.now();
    if (user.blocked_until_pin && user.blocked_until_pin.getTime() > now) {
      const blockedTime = Math.ceil(
        (user.blocked_until_pin.getTime() - now) / 60000
      );
      message = `Account is blocked, try again after ${blockedTime} minutes`;
    } else {
      const remainingAttempt = 3 - user.wrong_pin_attempts;
      message =
        remainingAttempt > 0
          ? `Invalid PIN. You have ${remainingAttempt} attempts left.`
          : "you have block for 15 minutes due to multiple wrong attempts";
    }
    throw new UnauthenticatedError(message);
  }
  const access_token = jwt.sign(
    {
      userId: userId,
    },
    process.env.SOCKET_TOKEN_SECRET,
    { expiresIn: process.env.SOCKET_TOKEN_EXPIRY }
  );
  const refresh_token = jwt.sign(
    {
      userId: userId,
    },
    process.env.REFRESH_SOCKET_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_SOCKET_TOKEN_EXPIRY }
  );
  res.status(StatusCodes.OK).json({
    success: true,
    socket_token: {
      socket_access_token: access_token,
      socket_refresh_token: refresh_token,
    },
  });
};

  const getProfile = async (req, res) => {
    const accessToken = req.headers.authorization.split(" ")[1];
    const decoded = jwt.verify(accessToken, process.env.JWT_SECRET);
    const userId = decoded.userId;
    const user = await User.findById(userId).select("-password -biometricKey");
    if (!user) {
      throw new NotFoundError(`user is not found with this id ${userId}`);
    }
    let phoneExists = false;
    let pinExists = false;
    if (user.phone_number) {
      phoneExists = true;
    }
    if (user.login_pin) {
      pinExists = true;
    }
    res
      .status(StatusCodes.OK)
      .json({
        userId: user._id,
        name: user.name,
        email: user.email,
        date_of_birth: user.date_of_birth,
        phone_exists: phoneExists,
        login_pin_exists: pinExists,
        balance: user.balance.toFixed(2)
      });
  };

export { updateProfile, setLoginPinFirst, verifyPin, getProfile };
