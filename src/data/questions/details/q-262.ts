import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-262",
  "description": "Rank all suppliers by rating descending (allowing gaps on ties) as supplier_rank. Return supplier_name, rating, and supplier_rank, ordered by supplier_rank.",
  "requiredColumns": [
    "supplier_name",
    "rating",
    "supplier_rank"
  ],
  "orderMatters": true,
  "orderBy": [
    "supplier_rank"
  ],
  "starterQuery": "-- Problem: Rank Suppliers by Vendor Rating\n-- Database: Supply Chain & Logistics | Target Table(s): suppliers\n-- Required Output Columns: supplier_name, rating, supplier_rank\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT supplier_name, rating, RANK() OVER (ORDER BY rating DESC) AS supplier_rank FROM suppliers ORDER BY supplier_rank;",
  "hint": "Use a competition window ranking function ordered by rating descending.",
  "explanation": "RANK() OVER (ORDER BY rating DESC) assigns supplier quality ranks from highest rating to lowest while leaving gaps whenever vendors tie on score. Ordering the outer query by supplier_rank presents the ranked vendor scorecard cleanly. Remember to specify DESC inside OVER() so top-rated suppliers receive rank 1 rather than the lowest-rated ones."
};

export default detail;
