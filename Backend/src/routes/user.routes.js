import express from "express";
import userController from "../controller/user.controller.js";

const userRouter = express.Router();

userRouter.post("/register", userController.registeruser);
userRouter.post("/login", userController.loginUser);


export default userRouter;
