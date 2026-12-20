import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-201",
  "description": "Return product_id and name_prefix containing the first 4 characters of each product name.",
  "requiredColumns": [
    "product_id",
    "name_prefix"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Product Name Prefix Extraction\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: product_id, name_prefix\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT product_id, SUBSTR(name, 1, 4) AS name_prefix FROM products;",
  "hint": "Extract the first 4 characters of each product name using SQLite's SUBSTR() function.",
  "explanation": "SUBSTR(name, 1, 4) slices four characters beginning at 1-based position 1 of each product name to create name_prefix. Remember that SQL SUBSTR() starts at index 1 rather than 0—starting at 0 in SQLite shifts the window and returns one fewer character."
};

export default detail;
