import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-211",
  "description": "Return user_id and clean_email with any leading and trailing whitespace removed from email.",
  "requiredColumns": [
    "user_id",
    "clean_email"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Sanitize User Email Spacing\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): users\n-- Required Output Columns: user_id, clean_email\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT user_id, TRIM(email) AS clean_email FROM users;",
  "hint": "Strip surrounding spaces from email using SQLite's TRIM() function.",
  "explanation": "TRIM(email) removes leading and trailing spaces from each email address without altering characters inside the string, returning clean_email alongside user_id. If you ever need to strip spaces from only one side, LTRIM() and RTRIM() are available as directional alternatives in SQLite."
};

export default detail;
