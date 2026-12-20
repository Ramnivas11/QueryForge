import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-150",
  "description": "Using a CTE, calculate total revenue (sum of quantity times unit_price) for each product sold, then return product_id and total_revenue.",
  "requiredColumns": [
    "product_id",
    "total_revenue"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Order Item Revenue CTE\n-- Database: E-Commerce Marketplace | Target Table(s): order_items\n-- Required Output Columns: product_id, total_revenue\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH ItemRev AS (SELECT product_id, SUM(quantity * unit_price) AS total_revenue FROM order_items GROUP BY product_id) SELECT product_id, total_revenue FROM ItemRev;",
  "hint": "Group order_items by product_id inside a CTE to sum quantity times unit_price, then query the CTE for product_id and total_revenue.",
  "explanation": "Grouping order_items by product_id inside a CTE named ItemRev aggregates SUM(quantity * unit_price) as total_revenue before projecting the columns in the outer SELECT. Structuring revenue calculations in a CTE makes it straightforward to join products or apply revenue ranking in a later step. A common error is multiplying SUM(quantity) * SUM(unit_price) instead of summing the row-level product inside SUM()."
};

export default detail;
