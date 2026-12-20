import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-156",
  "description": "Using a CTE FilmRating, compute average score per movie_id, then return the movie title and avg_score for movies with avg_score >= 9.0.",
  "requiredColumns": [
    "title",
    "avg_score"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Top Rated Film CTE\n-- Database: Cinema & Streaming Platform | Target Table(s): movies, ratings\n-- Required Output Columns: title, avg_score\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH FilmRating AS (SELECT movie_id, AVG(score) AS avg_score FROM ratings GROUP BY movie_id) SELECT m.title, fr.avg_score FROM movies m JOIN FilmRating fr ON m.movie_id = fr.movie_id WHERE fr.avg_score >= 9.0;",
  "hint": "Average rating scores per movie_id in a FilmRating CTE, then join to movies and keep rows meeting the 9.0 threshold.",
  "explanation": "Computing AVG(score) grouped by movie_id inside FilmRating condenses individual ratings into one row per movie before joining movies to fetch title and filtering avg_score >= 9.0. Pre-aggregating ratings in a CTE avoids grouping by movie title columns in the main query. You could also filter HAVING AVG(score) >= 9.0 directly inside the CTE before joining movies so fewer rows enter the join."
};

export default detail;
