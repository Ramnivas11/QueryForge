import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-247",
  "description": "Assign an incremental row number starting at 1 to employees within each department (dept_id) ordered by salary descending as dept_row_num. Return dept_id, first_name, salary, and dept_row_num, ordered by dept_id and dept_row_num.",
  "requiredColumns": [
    "dept_id",
    "first_name",
    "salary",
    "dept_row_num"
  ],
  "orderMatters": true,
  "orderBy": [
    "dept_id",
    "dept_row_num"
  ],
  "starterQuery": "-- Problem: Row Number within Department\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: dept_id, first_name, salary, dept_row_num\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT dept_id, first_name, salary, ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS dept_row_num FROM employees ORDER BY dept_id, dept_row_num;",
  "hint": "Partition a row-numbering window function by dept_id and order by salary descending inside each department.",
  "explanation": "ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) resets the sequential counter back to 1 at every dept_id boundary, numbering employees from highest paid to lowest paid within each department. Without PARTITION BY dept_id, row numbering would run across the entire company instead of restarting per department. Note that equal salaries receive arbitrary relative order unless you add a tie-breaker column like emp_id to ORDER BY."
};

export default detail;
