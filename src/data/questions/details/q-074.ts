import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-074",
  "description": "Find the average salary for each department, including only active employees.",
  "requiredColumns": [
    "dept_id",
    "avg_salary"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Average Salary by Department\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: dept_id, avg_salary\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT dept_id, AVG(salary) AS avg_salary FROM employees WHERE status = 'Active' GROUP BY dept_id;",
  "hint": "Filter for Active employees before grouping by department and averaging their salaries.",
  "explanation": "Filtering WHERE status = 'Active' removes inactive employees before GROUP BY dept_id buckets the remaining rows and AVG(salary) computes each department's mean pay. Understanding SQL clause execution order is key here: WHERE filters individual rows prior to grouping, whereas HAVING filters groups afterward. Putting status = 'Active' inside HAVING fails unless status is in GROUP BY, and omitting the filter mixes departed staff into active payroll averages."
};

export default detail;
