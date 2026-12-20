import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-114",
  "description": "Find products that have never appeared in any order_items.",
  "requiredColumns": [
    "product_id",
    "name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Products Never Ordered\n-- Database: E-Commerce Marketplace | Target Table(s): products, order_items\n-- Required Output Columns: product_id, name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT p.product_id, p.name FROM products p LEFT JOIN order_items oi ON p.product_id = oi.product_id WHERE oi.item_id IS NULL;",
  "hint": "Left join products to order_items and keep rows with no matching line item ID.",
  "explanation": "By starting with products and applying a LEFT JOIN to order_items on product_id, unpurchased items remain in the result set with NULL order-line attributes. Filtering WHERE oi.item_id IS NULL surfaces every product that has never appeared in an order line. Avoid filtering oi.item_id = NULL, which always evaluates to unknown, or using NOT IN if the subquery column could ever contain NULLs."
};

export default detail;
