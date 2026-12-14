import axios from "axios";

const getMovies = async (req, res) => {
  try {
    const response = await axios.get(`${process.env.AI_SERVICE_URL}/movies/`);

    return res.status(200).json({
      success: true,
      movies: response.data,
    });
  } catch (error) {
    console.error(
      "Movie service error:",
      error.response?.data || error.message,
    );

    return res.status(502).json({
      success: false,
      message: "Unable to fetch movies from AI service",
    });
  }
};

const getMovieById = async (req, res) => {
  try {
    const { movie_key } = req.params;

    const response = await axios.get(
      `${process.env.AI_SERVICE_URL}/movies/${movie_key}`,
    );

    return res.status(200).json({
      success: true,
      movie: response.data,
    });
  } catch (error) {
    return res.status(error.response?.status || 502).json({
      success: false,
      message: error.response?.data?.detail || "Unable to fetch movie",
    });
  }
};

const movie_recommendation = async (req, res) => {
  try {
    const { movie_key } = req.params;
    const response = await axios.get(
      `${process.env.AI_SERVICE_URL}/movies/${movie_key}/recommendations`,
    );
    return res.status(200).json({
      success: true,
      movie: response.data,
    });
  } catch (error) {
    return res.status(error.response?.status || 502).json({
      success: false,
      message: error.response?.data?.detail || "Unable to fetch movie",
    });
  }
};

const friend_recommendation = async (req, res) => {
  try {
    const userId = req.user.userId;
    const response = await axios.get(
      `${process.env.AI_SERVICE_URL}/movies/${userId}/recommendations`,
    );
    return res.status(200).json({
      success: true,
      movie: response.data,
    });
  } catch (error) {
    return res.status(error.response?.status || 502).json({
      success: false,
      message: error.response?.data?.detail || "Unable to fetch movie",
    });
  }
};

const hybrid_recommendation = async (req, res) => {
  try {
    const  userId  = req.user.userId;
    const response = await axios.get(
      `${process.env.AI_SERVICE_URL}/movies/${userId}/hybrid_recommendations`,
    );
    return res.status(200).json({
      success: true,
      movie: response.data,
    });
  } catch (error) {
    return res.status(error.response?.status || 502).json({
      success: false,
      message: error.response?.data?.detail || "Unable to fetch movie",
    });
  }
};

const ai = async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) {
      return res.status(400).json({
        message: "No question has asked",
      });
    }
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/ai/chat`, {
      question,
    });
    res.status(200).json(response.data);
  } catch (err) {
    console.log("Ai service error: ", err.message);
    res.status(500).json({
      message: "Chatbot is not responding",
    });
  }
};

export default {
  getMovies,
  getMovieById,
  movie_recommendation,
  ai,
  friend_recommendation,
  hybrid_recommendation,
};
