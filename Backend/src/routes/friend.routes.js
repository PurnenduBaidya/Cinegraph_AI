import express from "express";
import userMiddleware from "../middlewares/user.middleware.js";
import friendController from "../controller/friend.controller.js";

const friendRouter = express.Router();

friendRouter.post(
  "/request",
  userMiddleware.user,
  friendController.sendRequest,
);
friendRouter.post(
  "/accept",
  userMiddleware.user,
  friendController.acceptRequest,
);
friendRouter.post("/unfriend", userMiddleware.user, friendController.unFriend);

friendRouter.get("/search", userMiddleware.user, friendController.findFriend);

export default friendRouter;
