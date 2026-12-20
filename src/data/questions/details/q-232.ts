import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-232",
  "description": "Combine customer cities with product category names into a single unified list using UNION.",
  "requiredColumns": [
    "label"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customer Cities and Product Categories Set\n-- Database: E-Commerce Marketplace | Target Table(s): categories, customers\n-- Required Output Columns: label\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT city AS label FROM customers UNION SELECT category_name AS label FROM categories;",
  "hint": "Stack customer cities and category names into one unified column with UNION.",
  "explanation": "UNION vertically combines customer cities and product category names into one column (aliased label from the first SELECT) and removes any duplicate strings across the two tables. Column aliases only need to be named in the first SELECT of a UNION chain, though matching aliases in both branches helps readability. Using UNION ALL would keep cross-table string duplicates if a city matched a category name."
};

export default detail;
