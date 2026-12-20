import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-120",
  "description": "Find movies in our catalog that have not received any user ratings.",
  "requiredColumns": [
    "movie_id",
    "title"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Movies Without Any User Ratings\n-- Database: Cinema & Streaming Platform | Target Table(s): movies, ratings\n-- Required Output Columns: movie_id, title\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT m.movie_id, m.title FROM movies m LEFT JOIN ratings r ON m.movie_id = r.movie_id WHERE r.rating_id IS NULL;",
  "hint": "Left join movies to ratings and keep films whose rating primary key is null.",
  "explanation": "A LEFT JOIN from movies to ratings retains unrated films with NULL rating attributes, allowing WHERE r.rating_id IS NULL to isolate movies without any audience scores. Testing r.rating_id IS NULL instead of r.score IS NULL guarantees you are detecting absent rows rather than empty score fields. Alternatively, a correlated NOT EXISTS subquery on ratings handles the same logic concisely."
};

export default detail;
