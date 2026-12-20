import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-225",
  "description": "Group users by signup year-month ('YYYY-MM') as signup_month and count new users per month as new_users.",
  "requiredColumns": [
    "signup_month",
    "new_users"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Signups by Calendar Month\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): users\n-- Required Output Columns: signup_month, new_users\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT strftime('%Y-%m', signup_date) AS signup_month, COUNT(*) AS new_users FROM users GROUP BY signup_month;",
  "hint": "Format signup_date to 'YYYY-MM' with strftime() and group by that month string.",
  "explanation": "Applying strftime('%Y-%m', signup_date) truncates user signup dates to calendar year-month buckets so GROUP BY signup_month and COUNT(*) measure monthly acquisition trends. Keeping both year and month avoids collapsing January 2022 and January 2023 into the same group. An equivalent SQLite shortcut is SUBSTR(signup_date, 1, 7) when dates are guaranteed ISO 8601 strings."
};

export default detail;
