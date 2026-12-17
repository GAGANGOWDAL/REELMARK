# Reelmark: Movie Review Aggregator (MERN + Gemini AI)
 
A Letterboxd-inspired web app to log films, rate them in half stars and read a short AI summary of the reviews. Built as a Full Stack Development mini project.
 
![Home page](docs/screenshots/home.png)
 
## Features
 
- Film catalog with language, genre and search filters
- Half-star ratings (0.5 to 5.0), reviews, spoiler flag, likes and rating histogram
- AI autofill that corrects misspelled film titles and finds a poster
- AI review summary for each film
- Works without MongoDB or a Gemini key, using local fallbacks
 
## Tech Stack
 
| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Tailwind CSS, Vite |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose (local JSON fallback) |
| AI | Google Gemini API, Wikipedia lookup |
 
## Screenshots
 
| Film catalog | Recent reviews |
|---|---|
| ![Catalog](docs/screenshots/catalog.png) | ![Reviews](docs/screenshots/reviews.png) |
 
| Log a film | AI autofill |
|---|---|
| ![Form](docs/screenshots/log-film.png) | ![Autofill](docs/screenshots/autofill.png) |
 
## Getting Started
 
You need a recent version of Node.js (20.19+ or 22.12+).
 
```bash
git clone https://github.com/GAGANGOWDAL/REELMARK.git
cd REELMARK/reelmark
npm install
cp .env.example .env    # Windows: copy .env.example .env
npm run dev
```
 
Open http://localhost:3000.
 
### Environment Variables (both optional)
 
| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Enables Gemini autofill and summaries |
| `MONGODB_URI` | For example `mongodb://127.0.0.1:27017/reelmark` |
 
Never commit your `.env` file.
 
## API
 
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/movies` | List films |
| GET | `/api/movies/:id` | Film and its reviews |
| POST | `/api/movies` | Log a film |
| GET | `/api/reviews` | Recent reviews |
| POST | `/api/movies/:id/reviews` | Add a review |
| PATCH | `/api/reviews/:reviewId/like` | Like a review |
| DELETE | `/api/reviews/:reviewId` | Delete a review |
| PATCH | `/api/movies/:id/poster` | Save a poster |
| POST | `/api/ai/autofill-film` | Autofill details |
| POST | `/api/ai/find-poster` | Find a poster |
| POST | `/api/movies/:id/ai-poster` | Find and save a poster |
| POST | `/api/movies/:id/ai-consensus` | Summarize reviews |
 
## Project Structure
 
```
reelmark/
├── server.ts          # Entry point
├── server/            # config, models, routes, services, data
└── src/               # React components, API client, types
```
 
## Limitations
 
This is a local academic project. It has no login or rate limiting, so do not deploy it publicly with your API key.
 
## Note
 
Film posters belong to their respective owners and are shown for educational purposes.
 
