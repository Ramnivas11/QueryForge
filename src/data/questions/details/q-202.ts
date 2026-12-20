import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-202",
  "description": "Return product_id and lower_name (each product name converted to all lowercase).",
  "requiredColumns": [
    "product_id",
    "lower_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Lowercase Product Names\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: product_id, lower_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT product_id, LOWER(name) AS lower_name FROM products;",
  "hint": "Convert product name text to lowercase using LOWER().",
  "explanation": "Applying LOWER(name) converts every character in name to lowercase and aliases the column as lower_name alongside product_id. Standardizing text case with LOWER() is common when generating URL slugs or case-insensitive deduplication keys."
};

export default detail;
