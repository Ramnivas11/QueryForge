import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-017",
  "description": "List the name, city, and square footage capacity of all logistics warehouses.",
  "requiredColumns": [
    "name",
    "city",
    "capacity_sqft"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Warehouse Capacity Overview\n-- Database: Supply Chain & Logistics | Target Table(s): warehouses\n-- Required Output Columns: name, city, capacity_sqft\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, city, capacity_sqft FROM warehouses;",
  "hint": "Project only name, city, and capacity_sqft out of the warehouses table.",
  "explanation": "Explicit column projection on warehouses returns name, city, and capacity_sqft for every facility without filtering rows. Listing the three required columns in order keeps the result clean and matches the expected output structure. Double-check the spelling of capacity_sqft rather than guessing capacity."
};

export default detail;
