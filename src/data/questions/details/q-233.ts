import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-233",
  "description": "Find all customer_ids who have either placed an order or left a review using UNION.",
  "requiredColumns": [
    "customer_id"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customers with Orders vs Reviews Union\n-- Database: E-Commerce Marketplace | Target Table(s): orders, reviews\n-- Required Output Columns: customer_id\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT customer_id FROM orders UNION SELECT customer_id FROM reviews;",
  "hint": "Combine customer_id lists from orders and reviews using the set UNION operator.",
  "explanation": "Using UNION between SELECT customer_id FROM orders and SELECT customer_id FROM reviews produces a single deduplicated list of every customer who either placed an order or submitted a review. Because UNION removes duplicates automatically, customers who both ordered and reviewed appear only once. Using UNION ALL instead would repeat customers who engaged on both sides, whereas a FULL OUTER JOIN is unnecessarily complex for a single ID list."
};

export default detail;
