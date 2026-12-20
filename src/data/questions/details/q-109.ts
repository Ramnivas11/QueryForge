import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-109",
  "description": "List all department names and their headcount, including departments with zero employees.",
  "requiredColumns": [
    "dept_name",
    "headcount"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: All Departments and Employee Headcounts\n-- Database: Corporate HR & Projects | Target Table(s): departments, employees\n-- Required Output Columns: dept_name, headcount\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT d.dept_name, COUNT(e.emp_id) AS headcount FROM departments d LEFT JOIN employees e ON d.dept_id = e.dept_id GROUP BY d.dept_name;",
  "hint": "Use a LEFT JOIN from departments to employees and count e.emp_id rather than all rows.",
  "explanation": "A LEFT JOIN from departments to employees preserves every department—even empty ones with zero assigned staff—by padding unmatched right-hand columns with NULL. Counting COUNT(e.emp_id) instead of COUNT(*) is the crucial step because COUNT(column) skips NULLs, returning 0 for empty departments whereas COUNT(*) would mistakenly count the NULL-padded row as 1. Using an INNER JOIN is another common mistake that drops zero-headcount departments completely."
};

export default detail;
