import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-234",
  "description": "Find customer IDs who have placed an order but have never written a review using EXCEPT.",
  "requiredColumns": [
    "customer_id"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customers Who Ordered but Never Reviewed (EXCEPT)\n-- Database: E-Commerce Marketplace | Target Table(s): orders, reviews\n-- Required Output Columns: customer_id\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT customer_id FROM orders EXCEPT SELECT customer_id FROM reviews;",
  "hint": "Use the set-difference operator EXCEPT to subtract reviewing customer IDs from ordering customer IDs.",
  "explanation": "The EXCEPT set operator returns distinct customer_id values from orders that do not appear anywhere in the reviews query, expressing set difference (A minus B) declaratively. Unlike NOT IN (SELECT customer_id FROM reviews), EXCEPT handles NULLs safely and deduplicates matching IDs automatically. A LEFT JOIN anti-join or NOT EXISTS subquery achieves the same result when extra customer columns like name or email are also needed."
};

export default detail;
