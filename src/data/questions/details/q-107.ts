import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-107",
  "description": "List item_name, warehouse name, and supplier_name.",
  "requiredColumns": [
    "item_name",
    "warehouse_name",
    "supplier_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Inventory with Warehouse and Supplier\n-- Database: Supply Chain & Logistics | Target Table(s): warehouses, suppliers, inventory\n-- Required Output Columns: item_name, warehouse_name, supplier_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT i.item_name, w.name AS warehouse_name, s.supplier_name FROM inventory i INNER JOIN warehouses w ON i.warehouse_id = w.warehouse_id INNER JOIN suppliers s ON i.supplier_id = s.supplier_id;",
  "hint": "Join inventory to warehouses on warehouse_id and to suppliers on supplier_id.",
  "explanation": "An inventory record links a physical storage location and a sourcing vendor, so joining inventory to warehouses and suppliers resolves both foreign keys into readable names. Aliasing w.name as warehouse_name distinguishes it clearly alongside item_name and supplier_name. A common mistake is joining warehouses and suppliers directly without going through inventory, which has no direct relationship key."
};

export default detail;
