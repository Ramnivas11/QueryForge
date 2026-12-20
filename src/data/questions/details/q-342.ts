import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-342",
  "description": "Aggregate completed line-item revenue (quantity times unit_price) per category as category_gmv, and compute each category's percentage share of total GMV rounded to 2 decimal places as gmv_share_pct. Return category_name, category_gmv, and gmv_share_pct ordered by category_gmv descending.",
  "requiredColumns": [
    "category_name",
    "category_gmv",
    "gmv_share_pct"
  ],
  "orderMatters": true,
  "orderBy": [
    "category_gmv"
  ],
  "starterQuery": "-- Marketplace GMV SQL: Category Share of Total GMV\nWITH CategoryRevenue AS (\n  SELECT c.category_name\n  -- TODO: Aggregate completed line-item revenue by category\n  FROM categories c\n)\nSELECT * FROM CategoryRevenue;",
  "solutionQuery": "WITH CategoryRevenue AS (\n  SELECT\n    c.category_name,\n    SUM(oi.quantity * oi.unit_price) AS category_gmv\n  FROM order_items oi\n  JOIN orders o ON oi.order_id = o.order_id\n  JOIN products p ON oi.product_id = p.product_id\n  JOIN categories c ON p.category_id = c.category_id\n  WHERE o.status = 'Completed'\n  GROUP BY c.category_id, c.category_name\n)\nSELECT\n  category_name,\n  category_gmv,\n  ROUND(category_gmv * 100.0 / SUM(category_gmv) OVER (), 2) AS gmv_share_pct\nFROM CategoryRevenue\nORDER BY category_gmv DESC;",
  "hint": "Aggregate completed line-item revenue per category in a CTE, then divide by the grand total computed via an unpartitioned window sum.",
  "explanation": "First, a CTE joins completed orders through order_items, products, and categories to compute category_gmv via SUM(oi.quantity * oi.unit_price). In the outer query, SUM(category_gmv) OVER () calculates grand total GMV across all grouped categories so each category's percentage share is computed in one expression. Computing the grand total with a separate scalar subquery is an alternative, while multiplying by 100.0 ensures floating-point accuracy before rounding.",
  "scenario": "Executive leadership wants a breakdown of Gross Merchandise Value (GMV) by category from Completed orders, along with each category’s percentage share of overall platform GMV."
};

export default detail;
