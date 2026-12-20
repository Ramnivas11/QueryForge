import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-315",
  "description": "Find the second highest distinct salary across all employees. Return salary as SecondHighestSalary.",
  "requiredColumns": [
    "SecondHighestSalary"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Second Highest Salary\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: SecondHighestSalary\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT MAX(salary) AS SecondHighestSalary FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);",
  "hint": "Exclude the global maximum salary using a subquery before taking the maximum of the remaining salaries.",
  "explanation": "The inner subquery finds the highest salary in the employees table, and the outer MAX(salary) returns the largest salary strictly below that ceiling, naturally deduplicating ties at the top. Unlike LIMIT 1 OFFSET 1 on DISTINCT salaries, wrapping the outer comparison in MAX() guarantees a single row with NULL when fewer than two distinct salaries exist. You can also solve this with DENSE_RANK() OVER (ORDER BY salary DESC) wrapped in an aggregate to preserve NULL behavior on single-salary datasets."
};

export default detail;
