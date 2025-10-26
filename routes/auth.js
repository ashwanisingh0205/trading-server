import express from "express";
import { login, logout, refreshToken, register } from "../controller/auth/auth.js";
import authentication from "../middleware/authentication.js";
const router=express.Router();

router.post("/register",register);
router.post("/login",login);
router.post("/refresh-token",refreshToken);
router.post("/logout",authentication,logout );

export default router;