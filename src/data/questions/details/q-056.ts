import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-056",
  "description": "Compute the average salary across all active employees.",
  "requiredColumns": [
    "avg_salary"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Average Employee Salary\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: avg_salary\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT AVG(salary) AS avg_salary FROM employees WHERE status = 'Active';",
  "hint": "Filter for Active employees and aggregate salary with AVG().",
  "explanation": "Filtering WHERE status = 'Active' isolates current employees before AVG(salary) calculates their arithmetic mean salary as avg_salary. Unlike SUM() / COUNT(*), AVG(salary) ignores NULL salaries in both numerator and denominator automatically. Forgetting the active status filter skews the mean with departed employees."
};

export default detail;
