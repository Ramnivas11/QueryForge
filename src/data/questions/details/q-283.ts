import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-283",
  "description": "Find product IDs that appear in more than 1 line item across all orders.",
  "requiredColumns": [
    "product_id",
    "order_occurrences"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Products Ordered Across Multiple Orders\n-- Database: E-Commerce Marketplace | Target Table(s): orders, order_items\n-- Required Output Columns: product_id, order_occurrences\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT product_id, COUNT(*) AS order_occurrences FROM order_items GROUP BY product_id HAVING COUNT(*) > 1;",
  "hint": "Group order_items by product_id and retain groups appearing more than once.",
  "explanation": "Applying GROUP BY product_id with HAVING COUNT(*) > 1 over order_items counts how many line-item rows reference each product across orders and keeps recurring products. Note that COUNT(*) counts distinct order line occurrences rather than summing quantity—a subtle distinction if a single line item had quantity 2. Putting COUNT(*) in WHERE triggers a SQL aggregate error."
};

export default detail;
