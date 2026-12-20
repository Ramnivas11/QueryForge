import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-090",
  "description": "Calculate the total number of shipments and total shipping cost for each carrier.",
  "requiredColumns": [
    "carrier",
    "shipment_count",
    "total_cost"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Shipments Count by Carrier\n-- Database: Supply Chain & Logistics | Target Table(s): shipments\n-- Required Output Columns: carrier, shipment_count, total_cost\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT carrier, COUNT(*) AS shipment_count, SUM(shipping_cost) AS total_cost FROM shipments GROUP BY carrier;",
  "hint": "Group shipments by carrier and calculate both row count and summed shipping_cost.",
  "explanation": "Grouping the shipments table by carrier combines COUNT(*) for shipment_count and SUM(shipping_cost) for total_cost in one aggregate pass. All columns in SELECT that are not inside an aggregate function must match the GROUP BY key. A common mistake is filtering to Delivered shipments only when the prompt asks for all shipments across every carrier."
};

export default detail;
