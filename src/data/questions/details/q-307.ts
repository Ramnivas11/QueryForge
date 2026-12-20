import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-307",
  "description": "Join genres, movies, and ratings to compute the average rating score per genre_name, rounded to 2 decimal places as avg_genre_rating.",
  "requiredColumns": [
    "genre_name",
    "avg_genre_rating"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Average Rating per Genre\n-- Database: Cinema & Streaming Platform | Target Table(s): genres, movies, ratings\n-- Required Output Columns: genre_name, avg_genre_rating\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT g.genre_name, ROUND(AVG(r.score), 2) AS avg_genre_rating FROM genres g JOIN movies m ON g.genre_id = m.genre_id JOIN ratings r ON m.movie_id = r.movie_id GROUP BY g.genre_name;",
  "hint": "Join genres to movies and movies to ratings, then group by genre_name and round the average score.",
  "explanation": "Joining genres -> movies -> ratings connects each user review score to its genre_name so GROUP BY g.genre_name and ROUND(AVG(r.score), 2) compute each genre's mean audience rating. Be aware that INNER JOIN excludes genres without rated movies and weights each genre by total rating count rather than averaging per movie first. Using LEFT JOIN with COALESCE would be the alternative if unrated genres needed to appear."
};

export default detail;
