import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-246",
  "description": "Assign consecutive ranks to employee salaries from highest to lowest without gaps on ties as dense_rank. Return emp_id, first_name, salary, and dense_rank, ordered by dense_rank.",
  "requiredColumns": [
    "emp_id",
    "first_name",
    "salary",
    "dense_rank"
  ],
  "orderMatters": true,
  "orderBy": [
    "dense_rank"
  ],
  "starterQuery": "-- Problem: Dense Rank Employees by Salary\n-- Database: Corporate HR & Projects | Target Table(s): employees, salaries\n-- Required Output Columns: emp_id, first_name, salary, dense_rank\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT emp_id, first_name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS dense_rank FROM employees ORDER BY dense_rank;",
  "hint": "Use a gapless window ranking function ordered by salary descending.",
  "explanation": "DENSE_RANK() OVER (ORDER BY salary DESC) ranks employees from highest to lowest salary without skipping numbers after ties (1, 2, 2, 3), making it ideal for tiering compensation bands. Unlike GROUP BY, window ranking keeps every employee row intact with their individual emp_id and first_name. Remember to sort the outer query by dense_rank so rows appear in rank order."
};

export default detail;
