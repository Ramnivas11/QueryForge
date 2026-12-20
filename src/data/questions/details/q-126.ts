import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-126",
  "description": "Find suppliers who currently have no items stored in any warehouse inventory.",
  "requiredColumns": [
    "supplier_id",
    "supplier_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Suppliers with No Stored Inventory\n-- Database: Supply Chain & Logistics | Target Table(s): suppliers, inventory\n-- Required Output Columns: supplier_id, supplier_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT s.supplier_id, s.supplier_name FROM suppliers s LEFT JOIN inventory i ON s.supplier_id = i.supplier_id WHERE i.inv_id IS NULL;",
  "hint": "Left join suppliers to inventory and filter for rows with no inventory primary key.",
  "explanation": "A LEFT JOIN from suppliers to inventory on supplier_id preserves vendors without active stock, and WHERE i.inv_id IS NULL surfaces suppliers that have zero inventory rows across all warehouses. Testing i.inv_id IS NULL reliably identifies missing matches without depending on quantity values. An equivalent alternative uses NOT EXISTS over inventory filtered by i.supplier_id = s.supplier_id."
};

export default detail;
