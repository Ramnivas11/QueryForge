import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-313",
  "description": "For delivered shipments (where delivery_date is recorded), calculate shipping_cost divided by transit days, rounded to 2 decimal places as cost_per_day. Return shipment_id and cost_per_day.",
  "requiredColumns": [
    "shipment_id",
    "cost_per_day"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Freight Shipping Cost per Day of Transit\n-- Database: Supply Chain & Logistics | Target Table(s): shipments\n-- Required Output Columns: shipment_id, cost_per_day\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT shipment_id, ROUND(shipping_cost / (julianday(delivery_date) - julianday(ship_date)), 2) AS cost_per_day FROM shipments WHERE delivery_date IS NOT NULL;",
  "hint": "Filter for delivered shipments with a non-null delivery_date, then divide shipping_cost by elapsed days using julianday().",
  "explanation": "Filtering WHERE delivery_date IS NOT NULL isolates completed shipments, and subtracting julianday(ship_date) from julianday(delivery_date) computes exact transit duration in days as a floating-point number. Dividing shipping_cost by that difference and rounding to 2 decimal places yields cost_per_day per shipment. A common pitfall is subtracting date strings directly in SQLite, which truncates dates to integer years rather than measuring elapsed days."
};

export default detail;
