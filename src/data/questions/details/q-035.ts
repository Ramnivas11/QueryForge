import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-035",
  "description": "Find users whose acquisition utm_source was 'organic' or 'google'.",
  "requiredColumns": [
    "user_id",
    "email",
    "utm_source"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Organic Acquisition Users\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): users\n-- Required Output Columns: user_id, email, utm_source\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT user_id, email, utm_source FROM users WHERE utm_source IN ('organic', 'google');",
  "hint": "Use the IN operator on utm_source to match 'organic' or 'google'.",
  "explanation": "WHERE utm_source IN ('organic', 'google') filters the users table to accounts acquired through either organic search or Google channels. Using IN is cleaner than chaining OR predicates, whereas writing utm_source = 'organic' AND utm_source = 'google' is impossible for a single row and returns zero records."
};

export default detail;
