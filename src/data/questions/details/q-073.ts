import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-073",
  "description": "Calculate the number of employees in each department (dept_id).",
  "requiredColumns": [
    "dept_id",
    "employee_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Headcount by Department\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: dept_id, employee_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT dept_id, COUNT(*) AS employee_count FROM employees GROUP BY dept_id;",
  "hint": "Group the employees table by department identifier and count the rows in each group.",
  "explanation": "Using GROUP BY dept_id collapses rows sharing the same department into one summary row per group so COUNT(*) returns the headcount for each department. This is the foundational pattern for segmented aggregation in SQL. A common mistake is selecting non-aggregated employee columns like first_name alongside COUNT(*) without grouping by them, or using COUNT(dept_id) unnecessarily when COUNT(*) counts all employee rows directly."
};

export default detail;
