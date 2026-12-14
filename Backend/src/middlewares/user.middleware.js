import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const user = async (req, res, next) => {
  const token = req.cookies.token;
  if (!token) {
    return res.status(400).json({
      success: false,
      message: "unathorize",
    });
  }
  try {
    const decode = jwt.verify(token, process.env.JWT_SECRET);
    if (!decode) {
      return res.status(403).json({ message: "Sorry can't find id" });
    }
    req.user = decode;
    next();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export default { user };
