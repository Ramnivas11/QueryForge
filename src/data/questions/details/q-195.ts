import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-195",
  "description": "Find shipment_id and destination_city for shipments that have not been delivered yet (null delivery_date).",
  "requiredColumns": [
    "shipment_id",
    "destination_city"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Undelivered In-Transit Shipments\n-- Database: Supply Chain & Logistics | Target Table(s): shipments\n-- Required Output Columns: shipment_id, destination_city\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT shipment_id, destination_city FROM shipments WHERE delivery_date IS NULL;",
  "hint": "Check delivery_date with IS NULL in the WHERE clause over shipments.",
  "explanation": "Filtering WHERE delivery_date IS NULL extracts shipments still in transit or delayed before delivery while projecting shipment_id and destination_city. Checking delivery_date IS NULL avoids relying on status strings alone if status updates lag, and avoids the = NULL trap."
};

export default detail;
