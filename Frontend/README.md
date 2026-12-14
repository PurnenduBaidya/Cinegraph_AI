# CineGraph AI — Frontend

A modern, cinematic movie recommendation system frontend built with **React 18**, **Tailwind CSS**, and **GSAP (GreenSock)** animations.

## 🚀 Key Features

- **Cinematic Dark UI**: Custom palette with glassmorphism, glowing accents, and neon styling.
- **GSAP Animations**:
  - Parallax floating ambient neon orbs in the hero section.
  - Staggered entrance animations for movie cards and search filter transitions.
  - Smooth modal zoom/fade animations (with backdrop blur).
  - Toast notification spring bounces.
  - Interactive half-star rating component animations.
- **Movie Discovery & Search**:
  - Live search by title, year, or keywords.
  - Filtering for top-rated, classics, and modern titles.
  - Modal details with IMDb score, runtime, release year, and votes.
- **Knowledge Graph & Recommendations**:
  - **Content-Based Recommendations**: Find similar movies connected via graph paths (`/:movie_key/recommendations`).
  - **Friend-Based Collaborative Filtering**: Movies highly rated by friends in the social network (`/api/movies/friend_recommendations`).
  - **Hybrid AI Recommendations**: Dual-pipeline collaborative filtering & graph algorithms (`/api/movies/hybrid_recommendations`).
- **Interactive Half-Star Ratings**:
  - Rate movies from 0.5 to 5.0 stars with 0.5 step precision (`/api/ratings/rate-movie/:movieKey`).
  - Update and delete ratings.
  - Dedicated "My Ratings" management modal (`/api/ratings/myRatings`).
- **Social Graph & Friends Hub**:
  - Search cinephiles by username or email (`/api/friend/search`).
  - Send and accept friend requests (`/api/friend/request`, `/api/friend/accept`).
  - Unfriend management (`/api/friend/unfriend`).
- **CineBot AI Assistant**:
  - Conversational movie chatbot drawer powered by LangChain (`/api/movies/ai/chat`).
  - Suggested prompt chips and formatted replies.
- **Authentication**:
  - JWT cookie-based login & registration (`/api/user/login`, `/api/user/register`).
  - Persistent login state with local storage synchronization.

## 🛠️ Getting Started

### 1. Install dependencies
```bash
cd Frontend
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
The application runs on `http://localhost:5173`.
All `/api/*` requests are automatically proxied to the backend at `http://localhost:3000`.

### 3. Build for Production
```bash
npm run build
```
The production bundle will be generated in `Frontend/dist/`.
