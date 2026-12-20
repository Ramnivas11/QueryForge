import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-339",
  "description": "For all active products (is_active = 1), join with categories to return category_name, name as product_name, price, cost, margin_pct (unit gross margin percentage rounded to 2 decimal places), and category_margin_rank (standard competition rank descending by unrounded margin within each category). Order by category_name ascending, category_margin_rank ascending, and product_name ascending.",
  "requiredColumns": [
    "category_name",
    "product_name",
    "price",
    "cost",
    "margin_pct",
    "category_margin_rank"
  ],
  "orderMatters": true,
  "orderBy": [
    "category_name",
    "category_margin_rank",
    "product_name"
  ],
  "starterQuery": "-- Merchandising SQL: Category Gross Margin Ranking\nSELECT c.category_name, p.name AS product_name\nFROM products p\nJOIN categories c ON p.category_id = c.category_id;",
  "solutionQuery": "SELECT\n  c.category_name,\n  p.name AS product_name,\n  p.price,\n  p.cost,\n  ROUND((p.price - p.cost) * 100.0 / p.price, 2) AS margin_pct,\n  RANK() OVER (\n    PARTITION BY p.category_id\n    ORDER BY (p.price - p.cost) * 1.0 / p.price DESC\n  ) AS category_margin_rank\nFROM products p\nJOIN categories c ON p.category_id = c.category_id\nWHERE p.is_active = 1\nORDER BY c.category_name ASC, category_margin_rank ASC, product_name ASC;",
  "hint": "Join active products with categories, calculate gross margin percentage, and apply a partitioned competition ranking function.",
  "explanation": "Filtering WHERE p.is_active = 1 after joining products and categories scopes the report to active catalog items, while RANK() OVER (PARTITION BY p.category_id ORDER BY (p.price - p.cost) * 1.0 / p.price DESC) computes within-category competition ranks on unrounded margin. Ordering RANK() by the unrounded expression ensures minor rounding differences do not create artificial ties or invert ranks. Do not use DENSE_RANK() here when standard competition gaps on ties are expected.",
  "scenario": "Merchandising analysts need to rank active catalog products by their unit gross margin percentage ((price - cost) / price) within each product category."
};

export default detail;
