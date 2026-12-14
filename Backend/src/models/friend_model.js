import { driver, NEO4J_DATABASE } from "../database/neo4j.js";
import { randomUUID } from "node:crypto";

const sendFriendRequest = async (senderId, receiverId) => {
  if (senderId === receiverId) {
    return {
      success: false,
      message: "You cannot send a friend request to yourself",
    };
  }

  const session = driver.session({
    database: NEO4J_DATABASE,
  });

  try {
    const result = await session.executeWrite(async (tx) => {
      const response = await tx.run(
        `
        MATCH (sender:User {userId: $senderId})
        MATCH (receiver:User {userId: $receiverId})

        WITH sender, receiver,

        EXISTS {
          MATCH (sender)-[:SENT_FRIEND_REQUEST]->(receiver)
        } AS requestExists,

        EXISTS {
          MATCH (receiver)-[:SENT_FRIEND_REQUEST]->(sender)
        } AS reverseRequestExists,

        EXISTS {
          MATCH (sender)-[:FRIENDS]-(receiver)
        } AS alreadyFriends

        FOREACH (_ IN CASE
          WHEN NOT requestExists
          AND NOT reverseRequestExists
          AND NOT alreadyFriends
          THEN [1] ELSE []
        END |
          MERGE (sender)-[r:SENT_FRIEND_REQUEST]->(receiver)
          ON CREATE SET
            r.requestId = $requestId,
            r.createdAt = datetime()
        )

        RETURN
          requestExists,
          reverseRequestExists,
          alreadyFriends
        `,
        {
          senderId,
          receiverId,
          requestId: randomUUID(),
        },
      );

      if (response.records.length === 0) {
        return {
          success: false,
          message: "Sender or receiver not found",
        };
      }

      const record = response.records[0];

      const requestExists = record.get("requestExists");
      const reverseRequestExists = record.get("reverseRequestExists");
      const alreadyFriends = record.get("alreadyFriends");

      if (alreadyFriends) {
        return {
          success: false,
          message: "You are already friends",
        };
      }

      if (requestExists) {
        return {
          success: false,
          message: "Friend request already sent",
        };
      }

      if (reverseRequestExists) {
        return {
          success: false,
          message:
            "This user has already sent you a friend request. Accept it instead.",
        };
      }

      return {
        success: true,
        message: "Friend request sent successfully",
      };
    });

    return result;
  } catch (error) {
    console.error("Send friend request error:", error.message);
    throw error;
  } finally {
    await session.close();
  }
};

const acceptFriendRequest = async (requesterId, receiverId) => {
  const session = driver.session({
    database: NEO4J_DATABASE,
  });

  try {
    const result = await session.executeWrite(async (tx) => {
      return await tx.run(
        `
        MATCH (requester:User {userId: $requesterId})
        MATCH (receiver:User {userId: $receiverId})

        OPTIONAL MATCH
          (requester)-[r:SENT_FRIEND_REQUEST]->(receiver)

        WITH requester, receiver, r,
        EXISTS {
          MATCH (requester)-[:IS_FRIEND]-(receiver)
        } AS alreadyFriends

        WITH requester, receiver, r, alreadyFriends,
        r IS NOT NULL AS requestExists

        FOREACH (_ IN CASE
          WHEN requestExists AND NOT alreadyFriends
          THEN [1]
          ELSE []
        END |
          DELETE r

          MERGE (requester)-[f:IS_FRIEND]->(receiver)

          ON CREATE SET
            f.friendshipId = $friendshipId,
            f.createdAt = datetime()
        )

        RETURN requestExists, alreadyFriends
        `,
        {
          requesterId,
          receiverId,
          friendshipId: randomUUID(),
        },
      );
    });

    if (result.records.length === 0) {
      return {
        success: false,
        message: "User not found",
      };
    }

    const record = result.records[0];

    if (record.get("alreadyFriends")) {
      return {
        success: false,
        message: "You are already friends",
      };
    }

    if (!record.get("requestExists")) {
      return {
        success: false,
        message: "Friend request not found",
      };
    }

    return {
      success: true,
      message: "Friend request accepted successfully",
    };
  } finally {
    await session.close();
  }
};

const unFriendUser = async (userId, friendId) => {
  const session = driver.session({
    database: NEO4J_DATABASE,
  });

  try {
    const result = await session.executeWrite(async (tx) => {
      return await tx.run(
        `
        MATCH (user:User {userId: $userId})
        MATCH (friend:User {userId: $friendId})

        OPTIONAL MATCH (user)-[r:IS_FRIEND]-(friend)

        WITH user, friend, collect(r) AS friendships

        FOREACH (relationship IN friendships |
          DELETE relationship
        )

        RETURN size(friendships) AS deletedCount
        `,
        {
          userId,
          friendId,
        },
      );
    });

    if (result.records.length === 0) {
      return {
        success: false,
        message: "User not found",
      };
    }

    const deletedCount = result.records[0].get("deletedCount").toNumber();

    if (deletedCount === 0) {
      return {
        success: false,
        message: "You are not friends with this user",
      };
    }

    return {
      success: true,
      message: "User unfriended successfully",
    };
  } finally {
    await session.close();
  }
};

const searchFriend = async (friend, loggedin_userId) => {
  const session = driver.session({
    database: NEO4J_DATABASE,
  });
  try {
    const result = await session.executeRead(async (tx) => {
      return await tx.run(
        `
      MATCH (u:User)
      WHERE u.userId <> $loggedInUserId
      AND (
        toLower(u.name) CONTAINS toLower($friend)
        OR toLower(u.email) CONTAINS toLower($friend)
      )
      RETURN u {
        .userId,
        .name,
        .email
      } AS user
      LIMIT 10
      `,
        {
          friend,
          loggedInUserId: loggedin_userId,
        },
      );
    });
    return result.records.map((record) => record.get("user"));
  } finally {
    await session.close();
  }
};

export { sendFriendRequest, acceptFriendRequest, searchFriend, unFriendUser };
