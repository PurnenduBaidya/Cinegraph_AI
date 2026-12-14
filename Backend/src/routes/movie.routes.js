import express from "express";
import movieController from "../controller/movie.controller.js";
import userMiddleware from "../middlewares/user.middleware.js";

const movieRouter = express.Router();

movieRouter.get(
  "/friend_recommendations",
  userMiddleware.user,
  movieController.friend_recommendation,
);
movieRouter.get(
  "/hybrid_recommendations",
  userMiddleware.user,
  movieController.hybrid_recommendation,
);
movieRouter.get("/", movieController.getMovies);
movieRouter.get("/:movie_key", movieController.getMovieById);
movieRouter.get(
  "/:movie_key/recommendations",
  movieController.movie_recommendation,
);

movieRouter.post("/ai/chat", movieController.ai);

export default movieRouter;
