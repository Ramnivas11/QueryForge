import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-144",
  "description": "Find suppliers who supply any item that is currently at or below its reorder level.",
  "requiredColumns": [
    "supplier_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Suppliers of Below Reorder Inventory\n-- Database: Supply Chain & Logistics | Target Table(s): suppliers, inventory\n-- Required Output Columns: supplier_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT supplier_name FROM suppliers WHERE supplier_id IN (SELECT supplier_id FROM inventory WHERE quantity_on_hand <= reorder_level);",
  "hint": "Match supplier_id against an IN subquery over inventory items at or below reorder_level.",
  "explanation": "Using IN with a subquery over inventory where quantity_on_hand <= reorder_level returns all supplier_id values that supply at least one depleted SKU, cleanly feeding the outer filter on suppliers. Note that <= includes items sitting exactly on their reorder_level as well as strictly below it; using < instead is a common off-by-one mistake. A correlated EXISTS check on inventory produces the same deduplicated supplier list."
};

export default detail;
