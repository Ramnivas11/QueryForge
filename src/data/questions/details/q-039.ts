import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-039",
  "description": "List all employees ordered alphabetically by last_name ascending, and by first_name ascending as a tiebreaker.",
  "requiredColumns": [
    "last_name",
    "first_name",
    "salary"
  ],
  "orderMatters": true,
  "orderBy": [
    "last_name",
    "first_name"
  ],
  "starterQuery": "-- Problem: Alphabetical Employee Directory\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: last_name, first_name, salary\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT last_name, first_name, salary FROM employees ORDER BY last_name ASC, first_name ASC;",
  "hint": "List both last_name and first_name ascending in the ORDER BY clause separated by a comma.",
  "explanation": "Multi-column sorting via ORDER BY last_name ASC, first_name ASC sorts primarily by surname and uses first_name only to break ties among employees sharing a last name. Notice that ASC is SQL's default sort direction, though writing it explicitly clarifies intent. Reversing the column order sorts by first name instead of surname."
};

export default detail;
