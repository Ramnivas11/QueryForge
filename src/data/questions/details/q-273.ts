import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-273",
  "description": "Order movies chronologically by release_year (with movie_id as tiebreaker) and return title, release_year, and the immediately preceding film title as prev_movie.",
  "requiredColumns": [
    "title",
    "release_year",
    "prev_movie"
  ],
  "orderMatters": true,
  "starterQuery": "-- Problem: Movie Release Sequence Lag\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: title, release_year, prev_movie\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, release_year, LAG(title) OVER (ORDER BY release_year, movie_id) AS prev_movie FROM movies ORDER BY release_year, movie_id;",
  "hint": "Retrieve the prior title using a lookback window function ordered by release_year and movie_id.",
  "explanation": "Using LAG(title) OVER (ORDER BY release_year, movie_id) attaches the previous film's title along a deterministic chronological sequence where movie_id breaks ties for same-year releases. Omitting movie_id as a secondary sort key inside OVER() and the outer ORDER BY can cause inconsistent pairing when multiple films share the same release_year. Using LAG() avoids fragile self-joins on non-sequential year gaps."
};

export default detail;
