import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-165",
  "description": "Categorize product availability: 'Out of Stock' if stock_quantity = 0, 'Low Stock' if stock_quantity < 20, else 'In Stock'. Return name, stock_quantity, and stock_status.",
  "requiredColumns": [
    "name",
    "stock_quantity",
    "stock_status"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Product Stock Availability Flag\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: name, stock_quantity, stock_status\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, stock_quantity, CASE WHEN stock_quantity = 0 THEN 'Out of Stock' WHEN stock_quantity < 20 THEN 'Low Stock' ELSE 'In Stock' END AS stock_status FROM products;",
  "hint": "Evaluate stock_quantity thresholds in a searched CASE expression starting from zero, then low stock, then the rest.",
  "explanation": "This searched CASE expression checks stock_quantity = 0 before stock_quantity < 20 so out-of-stock items are not swallowed by the broader < 20 condition. Short-circuit evaluation ensures each row receives the first matching label and defaults remaining rows to 'In Stock' via ELSE. Reversing the branches or forgetting ELSE leaves zero-stock items mislabeled or normal inventory returned as NULL."
};

export default detail;
