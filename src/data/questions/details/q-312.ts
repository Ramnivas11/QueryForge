import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-312",
  "description": "For warehouse 1, calculate total inventory units stored per square foot of capacity_sqft, rounded to 4 decimal places as units_per_sqft. Return name and units_per_sqft.",
  "requiredColumns": [
    "name",
    "units_per_sqft"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Warehouse Capacity Utilization Rate\n-- Database: Supply Chain & Logistics | Target Table(s): warehouses, inventory\n-- Required Output Columns: name, units_per_sqft\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT w.name, ROUND(SUM(i.quantity_on_hand) * 1.0 / w.capacity_sqft, 4) AS units_per_sqft FROM warehouses w JOIN inventory i ON w.warehouse_id = i.warehouse_id WHERE w.warehouse_id = 1 GROUP BY w.warehouse_id, w.name, w.capacity_sqft;",
  "hint": "Join warehouse 1 with its inventory rows, convert summed quantity_on_hand to float, and divide by capacity_sqft.",
  "explanation": "Joining warehouses to inventory on warehouse_id and filtering for warehouse 1 allows SUM(i.quantity_on_hand) to total all units stored there before dividing by w.capacity_sqft. Multiplying the sum by 1.0 forces floating-point division in SQLite so utilization below 1 unit per square foot is not truncated to zero before ROUND(..., 4). Grouping by w.warehouse_id, w.name, and w.capacity_sqft satisfies strict GROUP BY rules without altering the single-warehouse aggregate."
};

export default detail;
