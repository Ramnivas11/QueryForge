import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-045",
  "description": "List all professors ordered from highest paid to lowest paid.",
  "requiredColumns": [
    "name",
    "salary"
  ],
  "orderMatters": true,
  "orderBy": [
    "salary"
  ],
  "starterQuery": "-- Problem: Professors Ordered by Salary\n-- Database: Academic University | Target Table(s): professors\n-- Required Output Columns: name, salary\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, salary FROM professors ORDER BY salary DESC;",
  "hint": "Sort professors by salary in descending order.",
  "explanation": "Adding ORDER BY salary DESC after SELECT name, salary FROM professors arranges faculty compensation from highest to lowest without limiting row count. SQL defaults to ascending order when no direction keyword is provided, so omitting DESC sorts lowest paid first."
};

export default detail;
