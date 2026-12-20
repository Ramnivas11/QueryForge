import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-244",
  "description": "Combine warehouse cities with supplier countries into a single unified list of locations using UNION.",
  "requiredColumns": [
    "location"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Warehouse Cities and Supplier Countries Set\n-- Database: Supply Chain & Logistics | Target Table(s): warehouses, suppliers\n-- Required Output Columns: location\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT city AS location FROM warehouses UNION SELECT country AS location FROM suppliers;",
  "hint": "Merge warehouse cities and supplier countries into one column with UNION.",
  "explanation": "UNION vertically concatenates city from warehouses with country from suppliers under the column alias location, automatically eliminating duplicate place names across the two tables. Defining the alias location on the first SELECT governs the final result column header. Using UNION ALL keeps duplicates instead if total occurrences rather than unique locations were desired."
};

export default detail;
