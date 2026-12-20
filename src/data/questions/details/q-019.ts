import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-019",
  "description": "Find the first name, last name, and salary of employees earning between $70,000 and $100,000 inclusive.",
  "requiredColumns": [
    "first_name",
    "last_name",
    "salary"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Salary Range Filter\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: first_name, last_name, salary\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT first_name, last_name, salary FROM employees WHERE salary BETWEEN 70000 AND 100000;",
  "hint": "Use the inclusive BETWEEN operator on salary with the lower and upper bounds.",
  "explanation": "The BETWEEN 70000 AND 100000 predicate checks whether salary lies inclusively within [70000, 100000], making it concise for range filtering. Always place the smaller value first in BETWEEN low AND high, because reversing the bounds returns zero rows. An identical alternative is salary >= 70000 AND salary <= 100000."
};

export default detail;
