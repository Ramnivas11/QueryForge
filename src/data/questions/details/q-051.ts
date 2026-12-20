import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-051",
  "description": "List the 4 most recently registered users, ordered by signup_date descending.",
  "requiredColumns": [
    "email",
    "signup_date"
  ],
  "orderMatters": true,
  "orderBy": [
    "signup_date"
  ],
  "starterQuery": "-- Problem: Recent User Signups\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): users\n-- Required Output Columns: email, signup_date\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT email, signup_date FROM users ORDER BY signup_date DESC LIMIT 4;",
  "hint": "Order users by signup_date descending and limit results to 4 rows.",
  "explanation": "Sorting users with ORDER BY signup_date DESC orders registrations newest-first so LIMIT 4 returns the four most recent platform signups with email and signup_date. Omitting DESC sorts earliest signups first."
};

export default detail;
