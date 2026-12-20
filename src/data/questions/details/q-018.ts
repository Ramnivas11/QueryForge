import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-018",
  "description": "Find warehouses that have a storage capacity strictly greater than 200,000 square feet.",
  "requiredColumns": [
    "name",
    "capacity_sqft"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: High Capacity Warehouses\n-- Database: Supply Chain & Logistics | Target Table(s): warehouses\n-- Required Output Columns: name, capacity_sqft\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, capacity_sqft FROM warehouses WHERE capacity_sqft > 200000;",
  "hint": "Filter warehouses where capacity_sqft is strictly larger than 200000.",
  "explanation": "Using WHERE capacity_sqft > 200000 filters warehouses to facilities exceeding 200,000 square feet while returning name and capacity_sqft. Using >= instead of > is a common boundary bug when the prompt specifies strictly greater, and writing 200,000 with a comma causes a SQL syntax error."
};

export default detail;
