import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-068",
  "description": "Calculate the average movie duration in minutes.",
  "requiredColumns": [
    "avg_duration"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Average Film Duration\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: avg_duration\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT AVG(duration_minutes) AS avg_duration FROM movies;",
  "hint": "Compute the mean of duration_minutes across the movies table using AVG().",
  "explanation": "Applying AVG(duration_minutes) on movies computes the mean runtime in minutes across all catalog films as avg_duration. Remember not to use COUNT() or SUM(), and check the column name duration_minutes rather than length or runtime."
};

export default detail;
