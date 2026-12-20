import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-086",
  "description": "Count how many movies exist in each genre_id.",
  "requiredColumns": [
    "genre_id",
    "movie_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Movie Count by Genre\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: genre_id, movie_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT genre_id, COUNT(*) AS movie_count FROM movies GROUP BY genre_id;",
  "hint": "Group the movies table by genre_id and count the films in each group.",
  "explanation": "Applying GROUP BY genre_id with COUNT(*) summarizes catalog size per genre directly from the movies table. Every distinct genre_id represented in movies produces one row with its total film count. Keep in mind that genres defined in the genres table with zero movies would not appear in this single-table query; joining from genres with a LEFT JOIN is the standard alternative when empty categories must also be listed."
};

export default detail;
