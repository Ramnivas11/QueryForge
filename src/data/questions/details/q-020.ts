import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-020",
  "description": "Select departments located in either 'San Francisco' or 'Austin'.",
  "requiredColumns": [
    "dept_name",
    "location"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: San Francisco and Austin Departments\n-- Database: Corporate HR & Projects | Target Table(s): departments\n-- Required Output Columns: dept_name, location\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT dept_name, location FROM departments WHERE location IN ('San Francisco', 'Austin');",
  "hint": "Filter departments whose location matches either city using the IN list operator.",
  "explanation": "Using WHERE location IN ('San Francisco', 'Austin') tests whether each department's location matches any value in the list, which is cleaner and scales better than chaining OR conditions. A common mistake is connecting location = 'San Francisco' AND location = 'Austin', which is impossible for a single row and always returns zero rows."
};

export default detail;
