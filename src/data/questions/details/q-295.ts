import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-295",
  "description": "Find supplier countries that host more than 1 vendor partner.",
  "requiredColumns": [
    "country",
    "supplier_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Suppliers Sharing the Same Country\n-- Database: Supply Chain & Logistics | Target Table(s): suppliers\n-- Required Output Columns: country, supplier_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT country, COUNT(*) AS supplier_count FROM suppliers GROUP BY country HAVING COUNT(*) > 1;",
  "hint": "Group suppliers by country and filter for countries hosting more than one vendor.",
  "explanation": "Grouping suppliers by country and filtering with HAVING COUNT(*) > 1 finds countries containing multiple vendor partners, highlighting geographic concentration. Be sure to put COUNT(*) > 1 in HAVING rather than WHERE, and avoid adding supplier_name to SELECT because each group collapses multiple supplier rows into one summary row."
};

export default detail;
