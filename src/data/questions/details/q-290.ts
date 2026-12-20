import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-290",
  "description": "Find release years in which more than 1 movie was released in our catalog.",
  "requiredColumns": [
    "release_year",
    "movies_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Movies with Identical Release Year\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: release_year, movies_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT release_year, COUNT(*) AS movies_count FROM movies GROUP BY release_year HAVING COUNT(*) > 1;",
  "hint": "Group movies by release_year and keep years with more than one film.",
  "explanation": "Using GROUP BY release_year alongside HAVING COUNT(*) > 1 aggregates film counts per release year and filters to years containing two or more catalog titles. Separating row-level filtering (WHERE) from post-grouping filtering (HAVING) ensures SQLite evaluates COUNT(*) over each year bucket properly. Wrapping the grouped query in a CTE and filtering movies_count > 1 in an outer WHERE clause is a clean alternative."
};

export default detail;
