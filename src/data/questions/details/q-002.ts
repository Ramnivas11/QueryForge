import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-002",
  "description": "Select the department name and location for every department in the company.",
  "requiredColumns": [
    "dept_name",
    "location"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Department Names and Locations\n-- Database: Corporate HR & Projects | Target Table(s): departments\n-- Required Output Columns: dept_name, location\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT dept_name, location FROM departments;",
  "hint": "List only the dept_name and location columns from the departments table.",
  "explanation": "Specifying dept_name and location explicitly in SELECT performs column projection on the departments table, returning only those two attributes for every row. Avoiding SELECT * reduces unnecessary data transfer and guarantees a predictable output schema. Remember to separate column names with commas and omit a trailing comma before FROM."
};

export default detail;
