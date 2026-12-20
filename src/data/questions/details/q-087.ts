import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-087",
  "description": "Find the average review score for each movie_id in the ratings table.",
  "requiredColumns": [
    "movie_id",
    "avg_score"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Average Film Score by Movie\n-- Database: Cinema & Streaming Platform | Target Table(s): ratings\n-- Required Output Columns: movie_id, avg_score\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT movie_id, AVG(score) AS avg_score FROM ratings GROUP BY movie_id;",
  "hint": "Group ratings by movie_id and compute the arithmetic mean of score for each group.",
  "explanation": "Grouping the ratings table by movie_id and applying AVG(score) computes the mean audience rating per film across all submitted reviews. AVG() sums non-null score values and divides by the count of non-null ratings for each movie_id. A frequent mistake is joining movies with ratings unnecessarily when only movie_id is requested, or forgetting GROUP BY movie_id and producing a single table-wide average."
};

export default detail;
