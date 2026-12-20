import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-011",
  "description": "Select the title, release year, and duration in minutes of all movies.",
  "requiredColumns": [
    "title",
    "release_year",
    "duration_minutes"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Film Release Years\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: title, release_year, duration_minutes\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, release_year, duration_minutes FROM movies;",
  "hint": "Project only the three requested columns from the movies table.",
  "explanation": "Listing title, release_year, and duration_minutes explicitly in SELECT retrieves those three columns for all rows in movies without adding any WHERE filter. Explicit projection is preferred over SELECT * because it returns the exact schema expected and avoids pulling large unused fields. Check column names carefully—the runtime column is named duration_minutes rather than runtime."
};

export default detail;
