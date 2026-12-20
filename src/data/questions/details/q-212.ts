import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-212",
  "description": "Return warehouse name and route_code, formed by taking the first 3 letters of city in uppercase, a hyphen '-', and warehouse_id.",
  "requiredColumns": [
    "name",
    "route_code"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Warehouse Code Generation\n-- Database: Supply Chain & Logistics | Target Table(s): warehouses\n-- Required Output Columns: name, route_code\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, (UPPER(SUBSTR(city, 1, 3)) || '-' || warehouse_id) AS route_code FROM warehouses;",
  "hint": "Take the first three characters of city, convert them to uppercase, and concatenate '-' and warehouse_id.",
  "explanation": "Composing UPPER(SUBSTR(city, 1, 3)) || '-' || warehouse_id slices the three-letter city prefix, converts it to uppercase, and joins it with a hyphen and numeric warehouse_id into route_code. Using the || concatenation operator handles string-to-integer coercion cleanly without an explicit CAST. Watch out for omitting UPPER() or using a 0 start offset in SUBSTR(), which shifts the slice to two characters."
};

export default detail;
