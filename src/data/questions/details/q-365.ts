import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-365",
  "description": "For inventory items strictly below reorder_level, compute units_deficit (reorder_level minus quantity_on_hand), stock_coverage_pct (percentage of reorder_level on hand, rounded to 2 decimal places), and urgency_rank (standard competition rank ordered from lowest unrounded stock coverage ratio upward). Return item_name, warehouse_name, supplier_name, units_deficit, stock_coverage_pct, and urgency_rank ordered by urgency_rank ascending.",
  "requiredColumns": [
    "item_name",
    "warehouse_name",
    "supplier_name",
    "units_deficit",
    "stock_coverage_pct",
    "urgency_rank"
  ],
  "orderMatters": true,
  "orderBy": [
    "urgency_rank"
  ],
  "starterQuery": "-- Inventory Planning SQL: Restock Urgency Priority Queue\nSELECT i.item_name, w.name AS warehouse_name, s.supplier_name\nFROM inventory i\nJOIN warehouses w ON i.warehouse_id = w.warehouse_id\nJOIN suppliers s ON i.supplier_id = s.supplier_id;",
  "solutionQuery": "SELECT\n  i.item_name,\n  w.name AS warehouse_name,\n  s.supplier_name,\n  (i.reorder_level - i.quantity_on_hand) AS units_deficit,\n  ROUND(i.quantity_on_hand * 100.0 / i.reorder_level, 2) AS stock_coverage_pct,\n  RANK() OVER (\n    ORDER BY (i.quantity_on_hand * 1.0 / i.reorder_level) ASC\n  ) AS urgency_rank\nFROM inventory i\nJOIN warehouses w ON i.warehouse_id = w.warehouse_id\nJOIN suppliers s ON i.supplier_id = s.supplier_id\nWHERE i.quantity_on_hand < i.reorder_level\nORDER BY urgency_rank ASC;",
  "hint": "Join inventory, warehouses, and suppliers, filter items below reorder_level, and rank by the unrounded coverage ratio ascending.",
  "explanation": "Joining inventory with warehouses and suppliers and filtering WHERE i.quantity_on_hand < i.reorder_level narrows the result to depleted SKUs needing restock. Using RANK() OVER (ORDER BY (i.quantity_on_hand * 1.0 / i.reorder_level) ASC) assigns standard competition ranks from lowest relative stock coverage upward while ensuring float division. Ranking by the rounded percentage or using ROW_NUMBER() instead of RANK() is a common mistake that breaks ties inconsistently or alters competition ranking.",
  "scenario": "Supply chain planners need an automated restock priority queue for all inventory items currently below their reorder level."
};

export default detail;
