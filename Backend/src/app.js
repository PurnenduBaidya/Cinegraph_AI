import express from "express";
import userRouter from "./routes/user.routes.js";
import core from "cors";
import cookies from "cookie-parser";
import movieRouter from "./routes/movie.routes.js";
import friendRouter from "./routes/friend.routes.js";
import rateRouter from "./routes/ratings.routes.js";
const app = express();
app.use(
  core({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(cookies());
app.use(express.json());
app.use("/api/user", userRouter);
app.use("/api/movies", movieRouter);
app.use("/api/friend", friendRouter);
app.use("/api/ratings",rateRouter)
export default app;
