import neo4j from "neo4j-driver";
import dotenv from "dotenv";

dotenv.config();
const URI = process.env.NEO4J_URI;
const USER = process.env.NEO4J_USERNAME;
const PASSWORD = process.env.NEO4J_PASSWORD;
const NEO4J_DATABASE = process.env.NEO4J_DATABASE;
const driver = neo4j.driver(URI, neo4j.auth.basic(USER, PASSWORD));

const verifyConnection = async () => {
  try {
    await driver.verifyConnectivity();
    console.log("Neo4j connected successfully!");
  } catch (error) {
    console.error("Neo4j connection failed:", error.message);
  }
};

const closeConnection = async () => {
  await driver.close();
};

export { driver, NEO4J_DATABASE, verifyConnection, closeConnection };
