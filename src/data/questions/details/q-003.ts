import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-003",
  "description": "Find all departments that have a budget exceeding $500,000.",
  "requiredColumns": [
    "dept_id",
    "dept_name",
    "location",
    "budget"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: High Budget Departments\n-- Database: Corporate HR & Projects | Target Table(s): departments\n-- Required Output Columns: dept_id, dept_name, location, budget\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT * FROM departments WHERE budget > 500000;",
  "hint": "Read every column of the departments table and filter rows using a greater-than comparison on budget.",
  "explanation": "Combining SELECT * FROM departments with WHERE budget > 500000 compares each row's numeric budget against 500000 and returns only matching departments. Notice that numeric literals should be written without currency symbols or commas (500000, not $500,000), and strictly greater (>) excludes departments budgeted at exactly 500,000. Using >= instead of > is a common boundary error."
};

export default detail;
