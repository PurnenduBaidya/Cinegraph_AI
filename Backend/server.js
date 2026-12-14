import express from "express";
import app from "./src/app.js";
import startServer from "./src/database/connect_database.js";
import dotenv from "dotenv";

dotenv.config();
const port = 3000;

startServer();
app.listen(port, () => {
  console.log(`CineGraph AI Backend running on port ${port}`);
});

