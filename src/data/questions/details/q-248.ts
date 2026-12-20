import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-248",
  "description": "Find the top 1 highest earner in each department using a window ranking function inside a CTE or subquery. Return dept_id, first_name, and salary.",
  "requiredColumns": [
    "dept_id",
    "first_name",
    "salary"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Top Earner in Each Department via Window\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: dept_id, first_name, salary\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH RankedStaff AS (SELECT dept_id, first_name, salary, ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn FROM employees) SELECT dept_id, first_name, salary FROM RankedStaff WHERE rn = 1;",
  "hint": "Assign a per-department rank ordered by salary descending inside a CTE, then filter for the top rank in the outer query.",
  "explanation": "This query uses a Common Table Expression (CTE) combined with the ROW_NUMBER() window function partitioned by dept_id and ordered by salary descending to assign a unique rank to each employee within their department. The outer SELECT then filters for rows where the rank equals 1. A common mistake is attempting to place ROW_NUMBER() directly in the WHERE clause, which fails because window functions execute after WHERE filtering; alternatively, RANK() or DENSE_RANK() can be used if tied top earners should all be returned."
};

export default detail;
