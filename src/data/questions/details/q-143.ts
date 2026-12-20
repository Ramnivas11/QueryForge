import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-143",
  "description": "Find warehouse names that store any single inventory item with quantity_on_hand > 10000 using EXISTS.",
  "requiredColumns": [
    "name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Warehouses Storing More Than 10000 Units of any Item\n-- Database: Supply Chain & Logistics | Target Table(s): warehouses, inventory\n-- Required Output Columns: name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT w.name FROM warehouses w WHERE EXISTS (SELECT 1 FROM inventory i WHERE i.warehouse_id = w.warehouse_id AND i.quantity_on_hand > 10000);",
  "hint": "Use a correlated EXISTS subquery on inventory matching warehouse_id and checking for quantities above 10000.",
  "explanation": "A correlated EXISTS subquery checks whether any inventory row for the outer warehouse has quantity_on_hand > 10000 and stops scanning as soon as one qualifying SKU is found. That semi-join behavior guarantees each qualifying warehouse appears once regardless of how many high-stock items it holds. Joining warehouses directly to inventory without DISTINCT would emit the same warehouse name multiple times."
};

export default detail;
