import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-224",
  "description": "Find member names who joined during the calendar year 2021.",
  "requiredColumns": [
    "name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Members Who Joined in 2021\n-- Database: Public Library Network | Target Table(s): members\n-- Required Output Columns: name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name FROM members WHERE strftime('%Y', join_date) = '2021';",
  "hint": "Match the extracted 4-digit year from join_date against '2021' using strftime().",
  "explanation": "Filtering WHERE strftime('%Y', join_date) = '2021' selects names of members who joined in 2021 without needing separate start and end dates. Alternatively, join_date BETWEEN '2021-01-01' AND '2021-12-31' works on pure date strings and allows SQLite to use an index on join_date."
};

export default detail;
