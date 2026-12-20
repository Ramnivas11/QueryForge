import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-314",
  "description": "Calculate each inventory item's stock safety ratio (quantity_on_hand divided by reorder_level) rounded to 2 decimal places as stock_ratio. Return item_name and stock_ratio.",
  "requiredColumns": [
    "item_name",
    "stock_ratio"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Inventory Reorder Urgency Score\n-- Database: Supply Chain & Logistics | Target Table(s): inventory\n-- Required Output Columns: item_name, stock_ratio\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT item_name, ROUND((quantity_on_hand * 1.0 / reorder_level), 2) AS stock_ratio FROM inventory;",
  "hint": "Convert quantity_on_hand to floating point before dividing by reorder_level and rounding to 2 decimals.",
  "explanation": "Multiplying quantity_on_hand by 1.0 before dividing by reorder_level forces floating-point division in SQLite so ROUND(..., 2) returns exact ratios (such as 0.75 or 1.40) instead of truncating integers to 0 or 1. Integer truncation without * 1.0 (or CAST(... AS REAL)) is one of the easiest mistakes to miss in SQLite when both columns are INTEGERs. Ratios below 1.0 immediately reveal SKUs below their reorder threshold."
};

export default detail;
