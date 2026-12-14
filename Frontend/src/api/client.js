import axios from 'axios';

// Backend runs on port 3000
const API_BASE = '/api';

const client = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Authentication APIs
export const authAPI = {
  register: async (userData) => {
    const res = await client.post('/user/register', userData);
    return res.data;
  },
  login: async (credentials) => {
    const res = await client.post('/user/login', credentials);
    return res.data;
  },
};

// Movie & Recommendation APIs
export const movieAPI = {
  getMovies: async (limit = 24) => {
    const res = await client.get(`/movies?limit=${limit}`);
    return res.data;
  },
  getMovieById: async (movieKey) => {
    const res = await client.get(`/movies/${encodeURIComponent(movieKey)}`);
    return res.data;
  },
  getContentRecommendations: async (movieKey, limit = 8) => {
    const res = await client.get(`/movies/${encodeURIComponent(movieKey)}/recommendations?limit=${limit}`);
    return res.data;
  },
  getFriendRecommendations: async (limit = 10) => {
    const res = await client.get(`/movies/friend_recommendations?limit=${limit}`);
    return res.data;
  },
  getHybridRecommendations: async (limit = 10) => {
    const res = await client.get(`/movies/hybrid_recommendations?limit=${limit}`);
    return res.data;
  },
  chatWithAI: async (question) => {
    const res = await client.post('/movies/ai/chat', { question });
    return res.data;
  },
};

// Ratings APIs
export const ratingsAPI = {
  rateMovie: async (movieKey, rate) => {
    const res = await client.post(`/ratings/rate-movie/${encodeURIComponent(movieKey)}`, { rate });
    return res.data;
  },
  updateRating: async (movieKey, rate) => {
    const res = await client.put(`/ratings/update-rating/${encodeURIComponent(movieKey)}`, { rate });
    return res.data;
  },
  // Unified save rating that tries rateMovie (MERGE in Neo4j) and falls back to updateRating
  saveRating: async (movieKey, rate) => {
    try {
      const res = await client.post(`/ratings/rate-movie/${encodeURIComponent(movieKey)}`, { rate });
      return res.data;
    } catch (err) {
      try {
        const res = await client.put(`/ratings/update-rating/${encodeURIComponent(movieKey)}`, { rate });
        return res.data;
      } catch {
        throw err;
      }
    }
  },
  removeRating: async (movieKey) => {
    const res = await client.delete(`/ratings/remove-rating/${encodeURIComponent(movieKey)}`);
    return res.data;
  },
  getMyRatings: async () => {
    const res = await client.get('/ratings/myRatings');
    return res.data;
  },
};

// Social & Friends APIs
export const friendAPI = {
  searchUsers: async (userQuery) => {
    const res = await client.get(`/friend/search?user=${encodeURIComponent(userQuery)}`);
    return res.data;
  },
  sendFriendRequest: async (receiverId) => {
    const res = await client.post('/friend/request', { receiverId });
    return res.data;
  },
  acceptFriendRequest: async (requesterId) => {
    const res = await client.post('/friend/accept', { requesterId });
    return res.data;
  },
  unfriend: async (friendId) => {
    const res = await client.post('/friend/unfriend', { friendId });
    return res.data;
  },
};

export default client;
