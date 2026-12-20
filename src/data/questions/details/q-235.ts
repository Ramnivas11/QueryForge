import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-235",
  "description": "Find customer IDs who have both placed an order AND written a review using INTERSECT.",
  "requiredColumns": [
    "customer_id"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customers Who Both Ordered and Reviewed (INTERSECT)\n-- Database: E-Commerce Marketplace | Target Table(s): orders, reviews\n-- Required Output Columns: customer_id\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT customer_id FROM orders INTERSECT SELECT customer_id FROM reviews;",
  "hint": "Use the set-intersection operator INTERSECT between customer_id selections from orders and reviews.",
  "explanation": "INTERSECT returns only distinct customer_id values present in both the orders and reviews result sets, concisely finding customers who both bought and left feedback. INTERSECT automatically deduplicates even if a customer placed multiple orders and wrote multiple reviews. An INNER JOIN with DISTINCT or an IN/EXISTS filter achieves the same intersection when additional customer columns are needed."
};

export default detail;
