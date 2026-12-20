import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-026",
  "description": "Select professors who have tenure (tenure = 1) and earn more than $160,000.",
  "requiredColumns": [
    "name",
    "salary"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Tenured Professors with High Salary\n-- Database: Academic University | Target Table(s): professors\n-- Required Output Columns: name, salary\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, salary FROM professors WHERE tenure = 1 AND salary > 160000;",
  "hint": "Filter professors with both the integer tenure flag equal to 1 and salary above 160000.",
  "explanation": "Using AND to pair tenure = 1 with salary > 160000 selects tenured faculty earning strictly more than $160,000. Because tenure is stored as an integer bit flag (1 or 0), comparing against integer 1 avoids type mismatches, and strictly > excludes 160,000 exactly."
};

export default detail;
