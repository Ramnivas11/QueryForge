import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-059",
  "description": "Calculate the total stock_quantity across all active products.",
  "requiredColumns": [
    "total_stock"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Total Inventory Units Available\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: total_stock\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT SUM(stock_quantity) AS total_stock FROM products WHERE is_active = 1;",
  "hint": "Filter active products using is_active = 1 and sum their stock_quantity.",
  "explanation": "Filtering WHERE is_active = 1 before calling SUM(stock_quantity) totals available inventory units across active catalog items as total_stock. Remember that COUNT(*) would count product SKUs rather than summing physical units on hand. Omitting is_active = 1 lets discontinued stock enter the total."
};

export default detail;
