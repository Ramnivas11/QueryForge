import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-131",
  "description": "Find customers who ordered at least one product in category 2 (Computers).",
  "requiredColumns": [
    "customer_id",
    "first_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customers Who Bought Computers\n-- Database: E-Commerce Marketplace | Target Table(s): products, customers, orders, order_items\n-- Required Output Columns: customer_id, first_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT customer_id, first_name FROM customers WHERE customer_id IN (SELECT o.customer_id FROM orders o JOIN order_items oi ON o.order_id = oi.order_id JOIN products p ON oi.product_id = p.product_id WHERE p.category_id = 2);",
  "hint": "Filter customers with an IN subquery joining orders, order_items, and products for category 2.",
  "explanation": "Using IN with a multi-table subquery returns the set of customer_id values tied to orders containing products in category_id = 2, while keeping one row per matching customer. Filtering customers via IN avoids the duplicate customer rows you would get from joining customers directly to multiple matching line items without DISTINCT. A correlated EXISTS subquery checking the same join path is an equally effective alternative."
};

export default detail;
