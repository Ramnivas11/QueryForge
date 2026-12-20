import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-293",
  "description": "Find signup dates where multiple users joined.",
  "requiredColumns": [
    "signup_date",
    "user_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Users Sharing Same Signup Date\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): users\n-- Required Output Columns: signup_date, user_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT signup_date, COUNT(*) AS user_count FROM users GROUP BY signup_date HAVING COUNT(*) > 1;",
  "hint": "Group users by signup_date and filter for dates with more than one signup.",
  "explanation": "Grouping users by signup_date aggregates daily registrations with COUNT(*), and HAVING COUNT(*) > 1 identifies dates on which multiple users signed up. This duplicate-key detection pattern works directly because signup_date stores date-only strings; when full timestamps are present, wrapping the column in date() prevents sub-second differences from splitting same-day signups."
};

export default detail;
