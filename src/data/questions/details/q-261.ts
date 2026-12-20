import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-261",
  "description": "Find the single inventory item with the highest quantity_on_hand in each warehouse using a window ranking function. Return warehouse_id, item_name, and quantity_on_hand.",
  "requiredColumns": [
    "warehouse_id",
    "item_name",
    "quantity_on_hand"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Largest Inventory Item per Warehouse\n-- Database: Supply Chain & Logistics | Target Table(s): inventory\n-- Required Output Columns: warehouse_id, item_name, quantity_on_hand\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH RankedInventory AS (SELECT warehouse_id, item_name, quantity_on_hand, ROW_NUMBER() OVER (PARTITION BY warehouse_id ORDER BY quantity_on_hand DESC) AS rn FROM inventory) SELECT warehouse_id, item_name, quantity_on_hand FROM RankedInventory WHERE rn = 1;",
  "hint": "Partition inventory rows by warehouse_id ordered by quantity_on_hand descending in a CTE, then keep rank 1.",
  "explanation": "Using ROW_NUMBER() partitioned by warehouse_id and ordered by quantity_on_hand descending inside a CTE ranks every stocked item within each warehouse. The outer query filters to the top-ranked row per warehouse to return warehouse_id, item_name, and quantity_on_hand. Joining back to a GROUP BY MAX(quantity_on_hand) subquery is an alternative, though it returns multiple rows per warehouse whenever two items share the maximum stock count."
};

export default detail;
