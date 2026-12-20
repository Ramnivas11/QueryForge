import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-062",
  "description": "Find the average rating score across all customer reviews.",
  "requiredColumns": [
    "avg_rating"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Average Customer Review Rating\n-- Database: E-Commerce Marketplace | Target Table(s): reviews\n-- Required Output Columns: avg_rating\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT AVG(rating) AS avg_rating FROM reviews;",
  "hint": "Compute the arithmetic mean across all rows in reviews using AVG().",
  "explanation": "Calling AVG(rating) across the reviews table computes the overall mean satisfaction score as avg_rating in one table scan. Because no filtering or per-product grouping is requested, omitting GROUP BY collapses the entire table into a single average row. Watch out for accidentally naming the column score instead of rating."
};

export default detail;
