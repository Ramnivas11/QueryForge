import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-036",
  "description": "Identify all inventory items where the quantity_on_hand is less than or equal to the reorder_level.",
  "requiredColumns": [
    "item_name",
    "quantity_on_hand",
    "reorder_level"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Reorder Alert Inventory\n-- Database: Supply Chain & Logistics | Target Table(s): inventory\n-- Required Output Columns: item_name, quantity_on_hand, reorder_level\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT item_name, quantity_on_hand, reorder_level FROM inventory WHERE quantity_on_hand <= reorder_level;",
  "hint": "Compare quantity_on_hand directly against reorder_level using <= in the WHERE clause.",
  "explanation": "A column-to-column comparison (WHERE quantity_on_hand <= reorder_level) checks each inventory row's current stock against its own threshold rather than a fixed constant. Using <= includes items sitting right on their reorder point as well as strictly below it; using < alone misses items that just hit reorder_level."
};

export default detail;
