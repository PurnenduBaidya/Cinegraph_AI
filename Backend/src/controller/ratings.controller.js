import {
  rateMovie,
  updateRating,
  removeRating,
  getMyRatings,
} from "../models/ratings_model.js";

const ratingMovies = async (req, res) => {
  const user = req.user.userId;
  const { movieKey } = req.params;
  const { rate } = req.body;
  try {
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User Not Found!",
      });
    }
    if (
      typeof movieKey !== "string" ||
      typeof rate !== "number" ||
      !Number.isFinite(rate) ||
      rate < 0.5 ||
      rate > 5 ||
      rate * 2 !== Math.floor(rate * 2)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid movie key or rating. Rating must be between 0.5 and 5.",
      });
    }

    const result = await rateMovie(user, movieKey, rate);
    if (!result.success) {
      return res.status(404).json({
        success: false,
        result,
      });
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to rate Movie",
    });
  }
};

const updateMovieRating = async (req, res) => {
  try {
    const user = req.user.userId;
    const { movieKey } = req.params;
    const { rate } = req.body;

    if (
      typeof rate !== "number" ||
      !Number.isFinite(rate) ||
      rate < 0.5 ||
      rate > 5 ||
      rate * 2 !== Math.floor(rate * 2)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid rating. Use 0.5 to 5 in half-star increments.",
      });
    }
    const result = await updateRating(user, movieKey, rate);

    if (!result.success) {
      return res.status(404).json(result);
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update rating",
    });
  }
};

const removeMovieRating = async (req, res) => {
  try {
    const user = req.user.userId;
    const { movieKey } = req.params;

    const result = await removeRating(user, movieKey);

    if (!result.success) {
      return res.status(404).json(result);
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to remove rating",
    });
  }
};

const myRatings = async (req, res) => {
  try {
    const user = req.user.userId;
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User Not Found!",
      });
    }
    const result = await getMyRatings(user);
    if (!result.success) {
      return res.status(404).json(result);
    }
    return res.status(200).json(result);
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch data",
    });
  }
};
export default {
  ratingMovies,
  updateMovieRating,
  removeMovieRating,
  myRatings,
};
