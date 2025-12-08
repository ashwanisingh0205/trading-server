import express from "express";
import {
  login,
  logout,
  refreshToken,
  register,
} from "../controller/auth/auth.js";
import authentication from "../middleware/authentication.js";
import { checkEmail } from "../controller/auth/email.js";
import { signInWithOauth } from "../controller/auth/oauth.js";
import { sendOtp, verifyOtp } from "../controller/auth/otp.js";
import { getProfile, setLoginPinFirst, updateProfile, verifyPin } from "../controller/auth/user.js";
import { uploadBiometrics, verifyBiometrics } from "../controller/auth/biometrics.js";
const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/refresh-token", refreshToken);
router.post("/logout", authentication, logout);
router.post("/check-email", checkEmail);
router.post("/oauth", signInWithOauth);
router.post("/verify-otp", verifyOtp);
router.post("/send-otp", sendOtp);

router
  .route("/profile")
  .get(authentication, getProfile)
  .put(authentication, updateProfile);

  router.post("/set-pin",authentication,setLoginPinFirst);
  router.post("/verify-pin",authentication,verifyPin);
  router.post("/upload-biometric",authentication,uploadBiometrics);
  router.post("/verify-biometric",authentication,verifyBiometrics);

export default router;
