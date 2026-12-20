import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-096",
  "description": "List order_id, product name, quantity, and total line price (line_total = quantity * unit_price).",
  "requiredColumns": [
    "order_id",
    "name",
    "quantity",
    "line_total"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Detailed Line Items with Product Names\n-- Database: E-Commerce Marketplace | Target Table(s): products, order_items\n-- Required Output Columns: order_id, name, quantity, line_total\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT oi.order_id, p.name, oi.quantity, (oi.quantity * oi.unit_price) AS line_total FROM order_items oi INNER JOIN products p ON oi.product_id = p.product_id;",
  "hint": "Join order_items to products on product_id and multiply quantity by unit_price for each line item.",
  "explanation": "Joining order_items with products on product_id brings product names onto each order line while multiplying oi.quantity * oi.unit_price calculates the extended line_total. Notice that unit_price lives on order_items to preserve historical checkout pricing rather than relying on current products.price. Multiplying by p.price instead of oi.unit_price is a common error if catalog prices changed after the order was placed."
};

export default detail;
