import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-332",
  "description": "Find suppliers who are the sole supplier for multiple distinct inventory items.",
  "requiredColumns": [
    "supplier_name",
    "item_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Supplier Single Point of Failure (SPOF)\n-- Database: Supply Chain & Logistics | Target Table(s): suppliers, inventory\n-- Required Output Columns: supplier_name, item_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT s.supplier_name, COUNT(i.inv_id) AS item_count FROM suppliers s JOIN inventory i ON s.supplier_id = i.supplier_id GROUP BY s.supplier_id, s.supplier_name HAVING COUNT(i.inv_id) >= 2;",
  "hint": "Join suppliers with inventory, group by supplier, and filter for suppliers linked to at least two items.",
  "explanation": "Joining suppliers to inventory on supplier_id aggregates stocked items per vendor, and HAVING COUNT(i.inv_id) >= 2 highlights suppliers responsible for multiple inventory items. Grouping by both s.supplier_id and s.supplier_name avoids collapsing distinct suppliers with identical names. Using WHERE COUNT(...) instead of HAVING is a common syntax error because aggregate counts are only known after grouping."
};

export default detail;
