import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-048",
  "description": "Find the 3 longest movies by duration_minutes in descending order.",
  "requiredColumns": [
    "title",
    "duration_minutes"
  ],
  "orderMatters": true,
  "orderBy": [
    "duration_minutes"
  ],
  "starterQuery": "-- Problem: Longest Movies\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: title, duration_minutes\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, duration_minutes FROM movies ORDER BY duration_minutes DESC LIMIT 3;",
  "hint": "Sort movies by duration_minutes descending and take the first 3 rows.",
  "explanation": "ORDER BY duration_minutes DESC LIMIT 3 finds the three longest films in the catalog while projecting title and duration_minutes. Verify the exact column name duration_minutes, and include DESC so shortest films do not appear at the top."
};

export default detail;
