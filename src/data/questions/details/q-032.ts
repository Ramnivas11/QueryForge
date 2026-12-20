import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-032",
  "description": "Find movies with a duration of at least 150 minutes.",
  "requiredColumns": [
    "title",
    "duration_minutes"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Long Feature Films\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: title, duration_minutes\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, duration_minutes FROM movies WHERE duration_minutes >= 150;",
  "hint": "Filter movies using an inclusive greater-than-or-equal comparison on duration_minutes.",
  "explanation": "WHERE duration_minutes >= 150 selects all films running 150 minutes or longer while projecting title and duration_minutes. Using strictly > 150 is a common off-by-one bug when the requirement says 'at least 150 minutes'."
};

export default detail;
