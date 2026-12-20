import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-080",
  "description": "List category IDs having at least 3 products in inventory.",
  "requiredColumns": [
    "category_id"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Categories with At Least 3 Products\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: category_id\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT category_id FROM products GROUP BY category_id HAVING COUNT(*) >= 3;",
  "hint": "Group products by category_id and retain only categories meeting the minimum product count in HAVING.",
  "explanation": "Grouping products by category_id and filtering with HAVING COUNT(*) >= 3 identifies categories containing at least three products without needing to project the count column in SELECT. Even when an aggregate is absent from SELECT, HAVING can still evaluate COUNT(*) over each group. A common mistake is using strictly greater (>) instead of >= or placing COUNT(*) inside WHERE."
};

export default detail;
