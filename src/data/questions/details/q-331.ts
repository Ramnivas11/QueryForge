import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-331",
  "description": "Find shipment carrier and destination_city for shipments marked 'Delayed' with shipping_cost > 300.",
  "requiredColumns": [
    "carrier",
    "destination_city",
    "shipping_cost"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: High Risk Delayed Freight Shipments\n-- Database: Supply Chain & Logistics | Target Table(s): shipments\n-- Required Output Columns: carrier, destination_city, shipping_cost\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT carrier, destination_city, shipping_cost FROM shipments WHERE status = 'Delayed' AND shipping_cost > 300;",
  "hint": "Filter the shipments table on both status and shipping_cost threshold.",
  "explanation": "Applying a compound WHERE predicate combines an exact status match and a numeric threshold filter on shipping_cost to isolate costly delayed shipments. Selecting carrier, destination_city, and shipping_cost directly scans the shipments table without unnecessary joins. A frequent mistake is connecting conditions with OR instead of AND, which leaks on-time high-cost shipments and cheap delayed ones into the risk list."
};

export default detail;
