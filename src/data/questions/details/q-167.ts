import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-167",
  "description": "Classify orders: 'Premium' if total_amount >= 1000, 'Standard' if total_amount >= 300, else 'Small'. Return order_id, total_amount, and bracket.",
  "requiredColumns": [
    "order_id",
    "total_amount",
    "bracket"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customer Order Value Bracket\n-- Database: E-Commerce Marketplace | Target Table(s): orders\n-- Required Output Columns: order_id, total_amount, bracket\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT order_id, total_amount, CASE WHEN total_amount >= 1000 THEN 'Premium' WHEN total_amount >= 300 THEN 'Standard' ELSE 'Small' END AS bracket FROM orders;",
  "hint": "Use a searched CASE expression testing total_amount from the highest bracket downward.",
  "explanation": "Evaluating total_amount >= 1000 first and total_amount >= 300 second in a searched CASE expression partitions orders into Premium, Standard, and Small brackets without overlapping ranges. Ordering thresholds monotonically downward avoids redundant AND upper-bound checks on each branch. Writing >= 300 first is a frequent mistake that misclassifies >= 1000 orders as Standard."
};

export default detail;
