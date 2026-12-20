import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-072",
  "description": "Find the total shipping_cost spent across all shipments.",
  "requiredColumns": [
    "total_shipping_spend"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Total Freight Shipping Spend\n-- Database: Supply Chain & Logistics | Target Table(s): shipments\n-- Required Output Columns: total_shipping_spend\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT SUM(shipping_cost) AS total_shipping_spend FROM shipments;",
  "hint": "Apply SUM() to shipping_cost across the shipments table.",
  "explanation": "SUM(shipping_cost) adds freight charges across every row in shipments into a single total aliased total_shipping_spend. Because no status filter is requested, all shipments—whether delivered, delayed, or in transit—are included in total spend."
};

export default detail;
