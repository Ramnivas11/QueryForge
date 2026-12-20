import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-166",
  "description": "Calculate total_orders, completed_orders (status 'Completed'), and cancelled_orders (status 'Cancelled') in a single summary row using conditional aggregation.",
  "requiredColumns": [
    "total_orders",
    "completed_orders",
    "cancelled_orders"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Conditional Count of Orders by Status\n-- Database: E-Commerce Marketplace | Target Table(s): orders\n-- Required Output Columns: total_orders, completed_orders, cancelled_orders\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT COUNT(*) AS total_orders, SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completed_orders, SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled_orders FROM orders;",
  "hint": "Compute total_orders with COUNT(*) alongside two conditional SUM(CASE...) expressions for completed and cancelled counts.",
  "explanation": "Conditional aggregation places CASE WHEN inside SUM() to count multiple filtered subsets of orders in a single table scan alongside COUNT(*) for total_orders. Returning 1 for matching rows and 0 otherwise guarantees exact zero counts instead of NULL when a status is absent. Alternatively, COUNT(CASE WHEN status = ... THEN 1 END) achieves the same result because COUNT ignores NULLs, whereas filtering with WHERE status = 'Completed' would wrongly drop cancelled and total counts."
};

export default detail;
