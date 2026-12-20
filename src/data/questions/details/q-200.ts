import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-200",
  "description": "Find customer first names and the character length of each first name as name_length.",
  "requiredColumns": [
    "first_name",
    "name_length"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customer Name Length Check\n-- Database: E-Commerce Marketplace | Target Table(s): customers\n-- Required Output Columns: first_name, name_length\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT first_name, LENGTH(first_name) AS name_length FROM customers;",
  "hint": "Apply LENGTH() to first_name and alias the result as name_length.",
  "explanation": "LENGTH(first_name) returns the number of characters in each customer's first_name alongside the name itself. Note that LENGTH() includes any whitespace characters inside the string, and in SQLite works specifically for character counts whereas LEN() is SQL Server syntax."
};

export default detail;
