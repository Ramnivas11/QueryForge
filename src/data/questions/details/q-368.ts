import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-368",
  "description": "Aggregate supplied_skus and total_units_stocked per supplier, plus unit_share_pct (percentage of total stocked units across all suppliers, rounded to 2 decimal places). Return supplier_name, country, rating, supplied_skus, total_units_stocked, and unit_share_pct ordered by total_units_stocked descending and supplier_name ascending.",
  "requiredColumns": [
    "supplier_name",
    "country",
    "rating",
    "supplied_skus",
    "total_units_stocked",
    "unit_share_pct"
  ],
  "orderMatters": true,
  "orderBy": [
    "total_units_stocked",
    "supplier_name"
  ],
  "starterQuery": "-- Supply Chain SQL: Supplier Concentration Share\nSELECT s.supplier_name, s.country, s.rating\nFROM suppliers s\nJOIN inventory i ON s.supplier_id = i.supplier_id;",
  "solutionQuery": "WITH SupplierTotals AS (\n  SELECT\n    s.supplier_name,\n    s.country,\n    s.rating,\n    COUNT(i.inv_id) AS supplied_skus,\n    SUM(i.quantity_on_hand) AS total_units_stocked\n  FROM suppliers s\n  JOIN inventory i ON s.supplier_id = i.supplier_id\n  GROUP BY s.supplier_id, s.supplier_name, s.country, s.rating\n)\nSELECT\n  supplier_name,\n  country,\n  rating,\n  supplied_skus,\n  total_units_stocked,\n  ROUND(\n    total_units_stocked * 100.0 / SUM(total_units_stocked) OVER (),\n    2\n  ) AS unit_share_pct\nFROM SupplierTotals\nORDER BY total_units_stocked DESC, supplier_name ASC;",
  "hint": "Aggregate stocked SKUs and units per supplier in a CTE, then divide each supplier's units by the unpartitioned window sum.",
  "explanation": "Joining suppliers to inventory and grouping by supplier_id, supplier_name, country, and rating aggregates supplied_skus and total_units_stocked inside a CTE. In the outer query, an unpartitioned SUM(total_units_stocked) OVER () supplies total stocked inventory across all vendors to calculate unit_share_pct in one pass. A common mistake is dividing by SUM(total_units_stocked) without OVER(), which collapses all rows or raises an invalid aggregate error, though a scalar subquery over inventory works as an alternative.",
  "scenario": "Global sourcing analysts measure how much total unit inventory is tied to each supplier and rank suppliers by their total stocked units alongside their quality rating."
};

export default detail;
