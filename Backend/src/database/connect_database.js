import {verifyConnection, closeConnection} from './neo4j.js';

import dotenv from 'dotenv';
dotenv.config();    

const startServer = async () => {
  try {
    await verifyConnection();
    

    const shutdown = async () => {
      console.log("Shutting down server...");

      server.close(async () => {
        await closeConnection();
        console.log("Neo4j connection closed.");
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);

  } catch (error) {
    console.error("Server startup failed:", error.message);
    await closeConnection();
  }
};

export default startServer;