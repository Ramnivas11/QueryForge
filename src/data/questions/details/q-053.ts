import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-053",
  "description": "Find the 3 most expensive shipments by shipping_cost in descending order.",
  "requiredColumns": [
    "shipment_id",
    "carrier",
    "shipping_cost"
  ],
  "orderMatters": true,
  "orderBy": [
    "shipping_cost"
  ],
  "starterQuery": "-- Problem: Highest Cost Shipments\n-- Database: Supply Chain & Logistics | Target Table(s): shipments\n-- Required Output Columns: shipment_id, carrier, shipping_cost\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT shipment_id, carrier, shipping_cost FROM shipments ORDER BY shipping_cost DESC LIMIT 3;",
  "hint": "Order shipments by shipping_cost descending and cap at 3 rows.",
  "explanation": "ORDER BY shipping_cost DESC LIMIT 3 identifies the three costliest shipments across the shipments table while returning shipment_id, carrier, and shipping_cost. Omitting DESC returns the cheapest three shipments instead."
};

export default detail;
