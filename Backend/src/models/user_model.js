import { driver, NEO4J_DATABASE } from "../database/neo4j.js";
import { randomUUID } from "node:crypto";

const createUser = async (name, email, password) => {
  const session = driver.session({
    database: NEO4J_DATABASE,
  });

  try {
    const result = await session.executeWrite(async (user) => {
      return await user.run(
        `
        CREATE (u:User {
          userId: $userId,
          name: $name,
          email: $email,
          password: $password,
          createdAt: datetime()
        })
        RETURN u {
          .userId,
          .name,
          .email,
          .createdAt
        } AS user
        `,
        {
          userId: randomUUID(),
          name,
          email,
          password,
        },
      );
    });

    return result.records[0].get("user");
  } finally {
    await session.close();
  }
};

const findUserByEmail = async (email) => {
  const session = driver.session({
    database: NEO4J_DATABASE,
  });

  try {
    const result = await session.executeRead(async (user) => {
      return await user.run(
        `
        MATCH (u:User {email: $email})
        RETURN u
        `,
        { email },
      );
    });

    if (result.records.length === 0) {
      return null;
    }

    return result.records[0].get("u").properties;
  } finally {
    await session.close();
  }
};

export { createUser, findUserByEmail,};
