# Reelmark — Movie Review Aggregator (MERN + Gemini AI)

A clean, Letterboxd-inspired full-stack **MERN** web application built for a **Full Stack Development (FSD)** mini project. Focuses on two simple workflows: **logging a film** and **rating/reviewing films** (plus a 1-click AI Review Summary).

---

## 1. How This Project Maps to MERN (Easy Explanation for Your Teacher)

| Letter | Technology | What It Does in This App | Files in This Project |
| :--- | :--- | :--- | :--- |
| **M** | **MongoDB** (via **Mongoose**) | Stores films, half-star ratings, reviews, and AI summaries. | `server/config/db.ts`, `server/models/Movie.ts`, `server/models/Review.ts` |
| **E** | **Express.js** | Handles REST API routes (`GET`, `POST`, `PATCH`, `DELETE`) between React and the database. | `server/routes/movieRoutes.ts` |
| **R** | **React** (with TypeScript & Tailwind CSS) | The UI: film catalog, half-star rating picker, rating histogram, review form, and recent reviews feed. | `src/App.tsx`, `src/components/*`, `src/api/cinemaApi.ts` |
| **N** | **Node.js** | Runs the backend server (`server.ts`), connects the database, calls Gemini AI on the server, and serves the React app on port `3000`. | `server.ts`, `server/services/aiService.ts`, `server/services/repository.ts` |

> **Automatic Local Fallback:**  
> If `MONGODB_URI` is set in `.env` (starting with `mongodb://` or `mongodb+srv://`), the app uses **MongoDB + Mongoose**.  
> Otherwise, `server/services/repository.ts` saves data to `server/data/local-db.json` so your app works immediately even without MongoDB installed.

---

## 2. Backend REST API Endpoints

All endpoints live in `server/routes/movieRoutes.ts`:

- `GET /api/movies` — Lists all films with computed `averageRating`, `reviewCount`, and `ratingDistribution` (0.5★ to 5.0★).
- `GET /api/movies/:id` — Fetches one film, its rating histogram, and all its user reviews.
- `POST /api/movies` — Logs a new film (and optional initial rating & review).
- `GET /api/reviews` — Returns the Recent Reviews feed across all films.
- `POST /api/movies/:id/reviews` — Saves a new half-star rating (`0.5`–`5.0`) and review.
- `PATCH /api/reviews/:reviewId/like` — Increments the like count on a review.
- `DELETE /api/reviews/:reviewId` — Removes a review.
- `POST /api/movies/:id/ai-consensus` — Summarizes a film's reviews using Gemini AI (`@google/genai`).

---

## 3. How to Run Locally on Your Laptop

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Create `.env`** (copy `.env.example` to `.env`):
   ```env
   GEMINI_API_KEY="your-gemini-api-key"
   # Optional: paste your MongoDB connection string below
   MONGODB_URI="mongodb://127.0.0.1:27017/reelmark"
   ```
3. **Start the server:**
   ```bash
   npm run dev
   ```
4. Open **`http://localhost:3000`** in your browser.
