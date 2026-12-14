import { driver, NEO4J_DATABASE } from "../database/neo4j.js";

const rateMovie = async (userId, movieKey, rating) => {
  const session = driver.session({
    database: NEO4J_DATABASE,
  });

  try {
    const result = await session.executeWrite(async (tx) => {
      return await tx.run(
        `
        MATCH (u:User {userId: $userId})
        MATCH (m:Movie {movieKey: $movieKey})

        MERGE (u)-[r:RATED]->(m)

        ON CREATE SET
            r.createdAt = datetime()

        SET
            r.rating = $rating,
            r.updatedAt = datetime()

        RETURN
            u.userId AS userId,
            m.movieKey AS movieKey,
            m.title AS movieTitle,
            r.rating AS rating
        `,
        {
          userId,
          movieKey,
          rating,
        },
      );
    });

    if (result.records.length === 0) {
      return {
        success: false,
        message: "User or movie not found",
      };
    }

    const record = result.records[0];

    return {
      success: true,
      message: "Movie rated successfully",
      rating: {
        userId: record.get("userId"),
        movieKey: record.get("movieKey"),
        movieTitle: record.get("movieTitle"),
        rating: record.get("rating"),
      },
    };
  } finally {
    await session.close();
  }
};

const updateRating = async (userId, movieKey, rate) => {
  const session = driver.session({
    database: NEO4J_DATABASE,
  });

  try {
    const result = await session.executeWrite(async (tx) => {
      return await tx.run(
        `
        MATCH (u:User {userId: $userId})
              -[r:RATED]->
              (m:Movie {movieKey: $movieKey})

        SET r.rating = $rate,
            r.updatedAt = datetime()

        RETURN
            m.movieKey AS movieKey,
            m.title AS movieTitle,
            r.rating AS rating
        `,
        {
          userId,
          movieKey,
          rate,
        },
      );
    });

    if (result.records.length === 0) {
      return {
        success: false,
        message: "Rating not found",
      };
    }

    const record = result.records[0];

    return {
      success: true,
      message: "Rating updated successfully",
      rating: {
        movieKey: record.get("movieKey"),
        movieTitle: record.get("movieTitle"),
        rating: record.get("rating"),
      },
    };
  } finally {
    await session.close();
  }
};

const removeRating = async (userId, movieKey) => {
  const session = driver.session({
    database: NEO4J_DATABASE,
  });

  try {
    const result = await session.executeWrite(async (tx) => {
      return await tx.run(
        `
        MATCH (u:User {userId: $userId})
              -[r:RATED]->
              (m:Movie {movieKey: $movieKey})

        DELETE r

        RETURN m.movieKey AS movieKey,
               m.title AS movieTitle
        `,
        {
          userId,
          movieKey,
        },
      );
    });

    if (result.records.length === 0) {
      return {
        success: false,
        message: "Rating not found",
      };
    }

    return {
      success: true,
      message: "Rating removed successfully",
    };
  } finally {
    await session.close();
  }
};

const getMyRatings = async (userId) => {
  const session = driver.session({
    database: NEO4J_DATABASE,
  });

  try {
    const result = await session.executeRead(async (tx) => {
      return await tx.run(
        `
        MATCH (u:User {userId: $userId})
              -[r:RATED]->
              (m:Movie)

        RETURN
            m.movieKey AS movieKey,
            m.title AS title,
            m.year AS year,
            m.imdbRating AS imdbRating,
            r.rating AS userRating,
            toString(r.createdAt) AS ratedAt,
            toString(r.updatedAt) AS updatedAt

        ORDER BY r.updatedAt DESC
        `,
        {
          userId,
        }
      );
    });

    const ratings = result.records.map((record) => ({
      movieKey: record.get("movieKey"),
      title: record.get("title"),
      year: record.get("year"),
      imdbRating: record.get("imdbRating"),
      userRating: record.get("userRating"),
      ratedAt: record.get("ratedAt"),
      updatedAt: record.get("updatedAt"),
    }));

    return {
      success: true,
      total: ratings.length,
      ratings,
    };

  } finally {
    await session.close();
  }
};


export { rateMovie, updateRating, removeRating ,getMyRatings};
