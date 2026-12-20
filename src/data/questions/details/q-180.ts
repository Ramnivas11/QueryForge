import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-180",
  "description": "Classify suppliers: 'Tier 1 Gold' if rating >= 4.7, 'Tier 2 Silver' if rating >= 4.5, else 'Tier 3 Bronze'. Return supplier_name, rating, and quality_tier.",
  "requiredColumns": [
    "supplier_name",
    "rating",
    "quality_tier"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Supplier Quality Tier\n-- Database: Supply Chain & Logistics | Target Table(s): suppliers\n-- Required Output Columns: supplier_name, rating, quality_tier\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT supplier_name, rating, CASE WHEN rating >= 4.7 THEN 'Tier 1 Gold' WHEN rating >= 4.5 THEN 'Tier 2 Silver' ELSE 'Tier 3 Bronze' END AS quality_tier FROM suppliers;",
  "hint": "Evaluate supplier rating thresholds descending in a searched CASE expression.",
  "explanation": "Checking rating >= 4.7 before rating >= 4.5 in a searched CASE expression partitions suppliers into Gold, Silver, and Bronze tiers cleanly. Descending threshold order prevents top-rated vendors from stopping at the >= 4.5 branch. Remember to alias the resulting expression as quality_tier and avoid floating-point rounding changes before comparing."
};

export default detail;
