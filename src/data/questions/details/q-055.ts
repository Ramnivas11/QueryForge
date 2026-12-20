import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-055",
  "description": "Calculate the total annual base salary paid to all active employees combined.",
  "requiredColumns": [
    "total_payroll"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Total Company Payroll\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: total_payroll\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT SUM(salary) AS total_payroll FROM employees WHERE status = 'Active';",
  "hint": "Filter employees to Active status and apply the SUM() aggregate function to salary.",
  "explanation": "Applying SUM(salary) with WHERE status = 'Active' sums annual base compensation across all active employees into a single summary row aliased total_payroll. Filtering status = 'Active' before aggregation excludes inactive staff from payroll totals. Note that SUM() skips NULL values automatically if any existed, and omitting the AS total_payroll alias leaves an expression column name."
};

export default detail;
