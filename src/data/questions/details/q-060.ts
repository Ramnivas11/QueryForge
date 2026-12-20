import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-060",
  "description": "Calculate the average price of active products in our store.",
  "requiredColumns": [
    "average_price"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Average Product Price\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: average_price\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT AVG(price) AS average_price FROM products WHERE is_active = 1;",
  "hint": "Filter to active products and apply AVG() to the price column.",
  "explanation": "WHERE is_active = 1 restricts the scan to active items so AVG(price) computes their mean selling price as average_price. Because AVG() skips NULLs automatically, any product with an unset price would not pull the average toward zero. Always verify the output alias matches average_price."
};

export default detail;
