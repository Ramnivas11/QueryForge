import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-161",
  "description": "Using a CTE WarehouseStats, calculate total inventory units and distinct items per warehouse_id, then join with warehouses to show warehouse name, total_units, and item_count.",
  "requiredColumns": [
    "name",
    "total_units",
    "item_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Warehouse Inventory Summary CTE\n-- Database: Supply Chain & Logistics | Target Table(s): warehouses, inventory\n-- Required Output Columns: name, total_units, item_count\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH WarehouseStats AS (SELECT warehouse_id, SUM(quantity_on_hand) AS total_units, COUNT(*) AS item_count FROM inventory GROUP BY warehouse_id) SELECT w.name, ws.total_units, ws.item_count FROM warehouses w JOIN WarehouseStats ws ON w.warehouse_id = ws.warehouse_id;",
  "hint": "Aggregate summed quantity_on_hand and item row count per warehouse_id in a WarehouseStats CTE, then join warehouses.",
  "explanation": "Grouping inventory by warehouse_id inside the WarehouseStats CTE calculates both total_units via SUM(quantity_on_hand) and item_count via COUNT(*) in a single scan before joining warehouses for w.name. Joining the pre-aggregated CTE keeps warehouse lookups 1-to-1 and easy to extend with capacity utilization metrics. A common mistake is reversing COUNT(*) and SUM(quantity_on_hand) or forgetting to alias w.name if needed."
};

export default detail;
