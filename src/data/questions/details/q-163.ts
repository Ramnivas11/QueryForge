import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-163",
  "description": "Categorize employees into salary tiers: 'High' if salary >= 100000, 'Mid' if salary >= 70000, else 'Entry'. Return first_name, salary, and salary_tier.",
  "requiredColumns": [
    "first_name",
    "salary",
    "salary_tier"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Employee Salary Tier Classification\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: first_name, salary, salary_tier\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT first_name, salary, CASE WHEN salary >= 100000 THEN 'High' WHEN salary >= 70000 THEN 'Mid' ELSE 'Entry' END AS salary_tier FROM employees;",
  "hint": "Use a searched CASE expression evaluating the highest salary threshold first before falling through to Mid and Entry.",
  "explanation": "A searched CASE expression evaluates WHEN branches top to bottom and stops at the first true condition, so checking salary >= 100000 before salary >= 70000 correctly assigns High, Mid, and Entry tiers. Reversing those two branches is a common bug because any 100k+ salary also satisfies >= 70000 and would be mislabeled Mid unless bounded with AND. Always close CASE with END AS salary_tier so the output column matches the required name."
};

export default detail;
