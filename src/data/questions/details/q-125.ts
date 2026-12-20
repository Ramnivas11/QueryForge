import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-125",
  "description": "Find warehouses that have dispatched zero shipments.",
  "requiredColumns": [
    "warehouse_id",
    "name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Warehouses with No Outbound Shipments\n-- Database: Supply Chain & Logistics | Target Table(s): warehouses, shipments\n-- Required Output Columns: warehouse_id, name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT w.warehouse_id, w.name FROM warehouses w LEFT JOIN shipments s ON w.warehouse_id = s.origin_warehouse_id WHERE s.shipment_id IS NULL;",
  "hint": "Left join warehouses to shipments using origin_warehouse_id and keep rows with null shipment IDs.",
  "explanation": "Joining warehouses to shipments via LEFT JOIN on w.warehouse_id = s.origin_warehouse_id preserves idle hubs, while WHERE s.shipment_id IS NULL identifies warehouses with zero outbound shipments. Paying attention to the foreign-key name (origin_warehouse_id rather than warehouse_id) prevents join syntax errors. Using NOT EXISTS against shipments.origin_warehouse_id provides an equivalent anti-join alternative."
};

export default detail;
