import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-367",
  "description": "Include every warehouse (even with zero outbound shipments) and compute shipment_count, warehouse_freight_cost (total shipping_cost, defaulting to 0), and network_cost_share_pct (percentage of total network freight cost, rounded to 2 decimal places). Return name as warehouse_name, city, shipment_count, warehouse_freight_cost, and network_cost_share_pct ordered by warehouse_freight_cost descending and warehouse_name ascending.",
  "requiredColumns": [
    "warehouse_name",
    "city",
    "shipment_count",
    "warehouse_freight_cost",
    "network_cost_share_pct"
  ],
  "orderMatters": true,
  "orderBy": [
    "warehouse_freight_cost",
    "warehouse_name"
  ],
  "starterQuery": "-- Warehouse Operations SQL: Warehouse Outbound Cost Share\nWITH WarehouseSpend AS (\n  SELECT w.name AS warehouse_name, w.city\n  -- TODO: Aggregate outbound shipment counts and freight spend per warehouse\n  FROM warehouses w\n  LEFT JOIN shipments s ON w.warehouse_id = s.origin_warehouse_id\n)\nSELECT * FROM WarehouseSpend;",
  "solutionQuery": "WITH WarehouseSpend AS (\n  SELECT\n    w.name AS warehouse_name,\n    w.city,\n    COUNT(s.shipment_id) AS shipment_count,\n    COALESCE(SUM(s.shipping_cost), 0) AS warehouse_freight_cost\n  FROM warehouses w\n  LEFT JOIN shipments s ON w.warehouse_id = s.origin_warehouse_id\n  GROUP BY w.warehouse_id, w.name, w.city\n)\nSELECT\n  warehouse_name,\n  city,\n  shipment_count,\n  warehouse_freight_cost,\n  ROUND(\n    warehouse_freight_cost * 100.0 / SUM(warehouse_freight_cost) OVER (),\n    2\n  ) AS network_cost_share_pct\nFROM WarehouseSpend\nORDER BY warehouse_freight_cost DESC, warehouse_name ASC;",
  "hint": "Left join warehouses to shipments in a CTE to total freight cost per depot, then divide by the unpartitioned window sum.",
  "explanation": "Inside the WarehouseSpend CTE, a LEFT JOIN from warehouses to shipments on origin_warehouse_id preserves depots with zero outbound freight while COALESCE(SUM(s.shipping_cost), 0) turns NULL totals into 0. The outer query divides each depot's freight cost by SUM(warehouse_freight_cost) OVER () to calculate network_cost_share_pct across all warehouses. Remember to check origin_warehouse_id as the join key and multiply by 100.0 for floating-point percentage accuracy.",
  "scenario": "Regional operations directors need to see each warehouse’s outbound shipment count, total freight spend, and percentage share of network-wide freight spend."
};

export default detail;
