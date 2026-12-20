import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-183",
  "description": "Calculate total_comp (base amount plus bonus, treating null bonus as 0) for salaries in effective_year 2023. Return emp_id and total_comp.",
  "requiredColumns": [
    "emp_id",
    "total_comp"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Bonus Payment Coalesce to Zero\n-- Database: Corporate HR & Projects | Target Table(s): salaries\n-- Required Output Columns: emp_id, total_comp\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT emp_id, (amount + COALESCE(bonus, 0)) AS total_comp FROM salaries WHERE effective_year = 2023;",
  "hint": "Filter salaries to effective_year 2023 and guard nullable bonus values with COALESCE() before adding to amount.",
  "explanation": "In SQL arithmetic, adding NULL to any number produces NULL (for example, 95000 + NULL = NULL), so wrapping bonus in COALESCE(bonus, 0) replaces missing bonuses with 0 before adding amount. Filtering WHERE effective_year = 2023 keeps only 2023 compensation rows. An alternative is CASE WHEN bonus IS NULL THEN amount ELSE amount + bonus END, though COALESCE is shorter and cleaner."
};

export default detail;
