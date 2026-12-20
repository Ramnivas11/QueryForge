import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-196",
  "description": "List shipment_id, carrier, and delivery_status (the delivery_date, or 'Pending Delivery' when null) from shipments.",
  "requiredColumns": [
    "shipment_id",
    "carrier",
    "delivery_status"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Shipment Delivery Status Coalesce\n-- Database: Supply Chain & Logistics | Target Table(s): shipments\n-- Required Output Columns: shipment_id, carrier, delivery_status\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT shipment_id, carrier, COALESCE(delivery_date, 'Pending Delivery') AS delivery_status FROM shipments;",
  "hint": "Apply COALESCE() to delivery_date so undelivered shipments display 'Pending Delivery'.",
  "explanation": "Using COALESCE(delivery_date, 'Pending Delivery') replaces NULL timestamps on in-transit or delayed shipments with clear status copy while keeping delivered dates unchanged. Putting the fallback literal before the column in COALESCE is a common mistake that would overwrite every row with 'Pending Delivery' since string literals are never NULL. A CASE WHEN delivery_date IS NULL check is a valid alternative."
};

export default detail;
