import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-279",
  "description": "Calculate cumulative freight shipping_cost ordered by ship_date and shipment_id ascending as cumulative_cost. Return shipment_id, ship_date, shipping_cost, and cumulative_cost.",
  "requiredColumns": [
    "shipment_id",
    "ship_date",
    "shipping_cost",
    "cumulative_cost"
  ],
  "orderMatters": true,
  "orderBy": [
    "ship_date",
    "shipment_id"
  ],
  "starterQuery": "-- Problem: Running Freight Shipping Cost by Dispatch Date\n-- Database: Supply Chain & Logistics | Target Table(s): shipments\n-- Required Output Columns: shipment_id, ship_date, shipping_cost, cumulative_cost\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT shipment_id, ship_date, shipping_cost, SUM(shipping_cost) OVER (ORDER BY ship_date, shipment_id) AS cumulative_cost FROM shipments ORDER BY ship_date, shipment_id;",
  "hint": "Use a running SUM() window over shipping_cost ordered by ship_date and shipment_id ascending.",
  "explanation": "SUM(shipping_cost) OVER (ORDER BY ship_date, shipment_id) accumulates freight spend chronologically while using shipment_id to separate shipments dispatched on the same date. Without shipment_id as a tie-breaker in OVER(), SQLite's default RANGE frame adds same-day shipments together into identical cumulative values. Keep the outer ORDER BY aligned with the window sort order."
};

export default detail;
