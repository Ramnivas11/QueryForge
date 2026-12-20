import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-216",
  "description": "Return customer first_name and signup_year (the 4-digit year string extracted from created_at).",
  "requiredColumns": [
    "first_name",
    "signup_year"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customer Signup Year\n-- Database: E-Commerce Marketplace | Target Table(s): customers\n-- Required Output Columns: first_name, signup_year\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT first_name, strftime('%Y', created_at) AS signup_year FROM customers;",
  "hint": "Use strftime() with the four-digit year specifier on created_at.",
  "explanation": "Applying strftime('%Y', created_at) extracts the four-digit year string from each customer's created_at date as signup_year. Notice that YEAR(created_at) does not exist in SQLite; strftime('%Y', created_at) or SUBSTR(created_at, 1, 4) on ISO dates are the standard SQLite approaches."
};

export default detail;
