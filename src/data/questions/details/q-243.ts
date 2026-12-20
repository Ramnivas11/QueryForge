import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-243",
  "description": "Return emails for users in 'US' or 'UK' by combining two queries with UNION.",
  "requiredColumns": [
    "email"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Users from US or UK (UNION)\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): users\n-- Required Output Columns: email\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT email FROM users WHERE country = 'US' UNION SELECT email FROM users WHERE country = 'UK';",
  "hint": "Combine two country-filtered SELECT queries on users with UNION.",
  "explanation": "Using UNION connects a query for country = 'US' with one for country = 'UK', returning a deduplicated list of user emails from either country. Both queries must return the exact same column (email) in the same position. In production queries over a single table, WHERE country IN ('US', 'UK') is usually preferred as a faster one-pass alternative."
};

export default detail;
