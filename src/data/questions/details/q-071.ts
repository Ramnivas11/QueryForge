import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-071",
  "description": "Count how many total users have signed up on the platform.",
  "requiredColumns": [
    "total_users"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Total Registered SaaS Users\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): users\n-- Required Output Columns: total_users\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT COUNT(*) AS total_users FROM users;",
  "hint": "Count total rows in the users table using COUNT(*).",
  "explanation": "SELECT COUNT(*) AS total_users FROM users scans the users table and returns a single row containing total registered accounts. Counting COUNT(*) avoids omitting rows if any optional profile attribute happens to be NULL, unlike COUNT(optional_column)."
};

export default detail;
