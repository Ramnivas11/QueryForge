import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-321",
  "description": "Find customers who have ordered at least 2 distinct products in category 2 (Computers).",
  "requiredColumns": [
    "customer_id"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customers Ordering Multiple Computer Products\n-- Database: E-Commerce Marketplace | Target Table(s): products, customers, orders, order_items\n-- Required Output Columns: customer_id\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT o.customer_id FROM orders o JOIN order_items oi ON o.order_id = oi.order_id JOIN products p ON oi.product_id = p.product_id WHERE p.category_id = 2 GROUP BY o.customer_id HAVING COUNT(DISTINCT p.product_id) >= 2;",
  "hint": "Join orders, order_items, and products, restrict to category 2, and filter customers by distinct product count.",
  "explanation": "Joining orders to order_items and products links each customer to the product categories they purchased, and filtering WHERE p.category_id = 2 scopes the count to Computers. Grouping by o.customer_id with HAVING COUNT(DISTINCT p.product_id) >= 2 checks relational division breadth across distinct items rather than raw line-item rows. A common mistake is using COUNT(*) instead of COUNT(DISTINCT p.product_id), which mistakenly qualifies a customer who bought the same computer twice."
};

export default detail;
