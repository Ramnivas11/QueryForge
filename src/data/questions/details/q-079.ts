import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-079",
  "description": "Calculate total revenue and order count for each order status.",
  "requiredColumns": [
    "status",
    "total_revenue",
    "num_orders"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Order Revenue by Status\n-- Database: E-Commerce Marketplace | Target Table(s): orders\n-- Required Output Columns: status, total_revenue, num_orders\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT status, SUM(total_amount) AS total_revenue, COUNT(*) AS num_orders FROM orders GROUP BY status;",
  "hint": "Group the orders table by status and aggregate both total revenue and order count.",
  "explanation": "Applying GROUP BY status partitions the orders table by lifecycle state so SUM(total_amount) and COUNT(*) summarize revenue and order volume for each status. Including both metrics in one grouped query avoids scanning the orders table separately per status. A common mistake is filtering WHERE status = 'Completed' when a breakdown across all statuses is requested, or using COUNT(total_amount) instead of COUNT(*) if nullable totals existed."
};

export default detail;
