import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-004",
  "description": "Retrieve the name, price, and stock_quantity of all active products.",
  "requiredColumns": [
    "name",
    "price",
    "stock_quantity"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Catalog Products Listing\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: name, price, stock_quantity\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, price, stock_quantity FROM products WHERE is_active = 1;",
  "hint": "Project name, price, and stock_quantity from products where the integer active flag equals 1.",
  "explanation": "In SQLite, booleans are typically stored as integers (1 for true, 0 for false), so WHERE is_active = 1 filters out discontinued items while projecting name, price, and stock_quantity. Writing WHERE is_active = 'true' is a frequent cross-dialect mistake that returns zero rows on integer flag columns. Note that SQLite also treats bare TRUE as 1, though comparing = 1 matches the schema convention directly."
};

export default detail;
