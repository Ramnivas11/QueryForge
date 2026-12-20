import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-317",
  "description": "Find the employees who earn one of the top 3 unique salaries in each department. Return dept_id, first_name, and salary.",
  "requiredColumns": [
    "dept_id",
    "first_name",
    "salary"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Department Top Three Salaries\n-- Database: Corporate HR & Projects | Target Table(s): employees, salaries\n-- Required Output Columns: dept_id, first_name, salary\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH RankedSalaries AS (SELECT dept_id, first_name, salary, DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk FROM employees) SELECT dept_id, first_name, salary FROM RankedSalaries WHERE rnk <= 3;",
  "hint": "Rank distinct salaries per department without gaps using a window function in a CTE, then keep ranks up to 3.",
  "explanation": "Using DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) inside a CTE assigns gapless rankings to unique salary tiers within each department, so tied earners share the same rank without skipping subsequent salary levels. Filtering the outer query for rnk <= 3 keeps every employee in the top three salary tiers per department. Using ROW_NUMBER() or RANK() instead of DENSE_RANK() is a common mistake that drops tied earners or skips the third distinct salary tier."
};

export default detail;
