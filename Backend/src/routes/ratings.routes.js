import express from "express";
import ratingsController from "../controller/ratings.controller.js";
import userMiddleware from "../middlewares/user.middleware.js";
const rateRouter = express.Router();

rateRouter.post(
  "/rate-movie/:movieKey",
  userMiddleware.user,
  ratingsController.ratingMovies,
);

rateRouter.put(
  "/update-rating/:movieKey",
  userMiddleware.user,
  ratingsController.updateMovieRating,
);

rateRouter.delete(
  "/remove-rating/:movieKey",
  userMiddleware.user,
  ratingsController.removeMovieRating,
);

rateRouter.get("/myRatings", userMiddleware.user, ratingsController.myRatings);

export default rateRouter;
