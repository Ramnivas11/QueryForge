import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-280",
  "description": "Compare each shipment cost with the previous shipment cost ordered by ship_date and shipment_id ascending (current minus previous) as cost_variance. Return shipment_id, shipping_cost, and cost_variance.",
  "requiredColumns": [
    "shipment_id",
    "shipping_cost",
    "cost_variance"
  ],
  "orderMatters": true,
  "starterQuery": "-- Problem: Shipping Cost Difference vs Prior Shipment\n-- Database: Supply Chain & Logistics | Target Table(s): shipments\n-- Required Output Columns: shipment_id, shipping_cost, cost_variance\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT shipment_id, shipping_cost, (shipping_cost - LAG(shipping_cost) OVER (ORDER BY ship_date, shipment_id)) AS cost_variance FROM shipments ORDER BY ship_date, shipment_id;",
  "hint": "Subtract the prior shipment cost retrieved by a window offset function ordered by ship_date and shipment_id.",
  "explanation": "Using LAG(shipping_cost) OVER (ORDER BY ship_date, shipment_id) pulls the preceding shipment's cost across the whole shipments table so it can be subtracted from the current shipping_cost. Including shipment_id as a secondary sort key inside OVER() guarantees deterministic ordering when multiple shipments share the same ship_date. A common mistake is sorting only by ship_date, which makes row order and cost_variance ambiguous on same-day shipments."
};

export default detail;
