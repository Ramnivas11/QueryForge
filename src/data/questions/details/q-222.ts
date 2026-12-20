import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-222",
  "description": "Find movie_id and score for ratings submitted between '2023-01-01' and '2023-03-31'.",
  "requiredColumns": [
    "movie_id",
    "score"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Ratings Submitted in Early 2023\n-- Database: Cinema & Streaming Platform | Target Table(s): ratings\n-- Required Output Columns: movie_id, score\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT movie_id, score FROM ratings WHERE rated_date BETWEEN '2023-01-01' AND '2023-03-31';",
  "hint": "Filter ratings where rated_date falls within the inclusive Q1 2023 range using BETWEEN.",
  "explanation": "The BETWEEN '2023-01-01' AND '2023-03-31' predicate inclusively matches ISO date strings across the first quarter of 2023. Because rated_date stores YYYY-MM-DD dates without time suffixes, BETWEEN includes both boundary days accurately. If time-of-day components were ever present on the upper bound date, rewriting as rated_date >= '2023-01-01' AND rated_date < '2023-04-01' would prevent dropping late-day entries on March 31."
};

export default detail;
