import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-076",
  "description": "List department IDs whose average employee salary exceeds $80,000.",
  "requiredColumns": [
    "dept_id",
    "avg_salary"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: High Average Salary Departments\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: dept_id, avg_salary\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT dept_id, AVG(salary) AS avg_salary FROM employees GROUP BY dept_id HAVING AVG(salary) > 80000;",
  "hint": "Group employees by department and filter groups whose average salary exceeds the threshold using HAVING.",
  "explanation": "Grouping employees by dept_id and applying HAVING AVG(salary) > 80000 retains only departments whose mean employee salary strictly exceeds 80,000. Both WHERE salary > 80000 and HAVING AVG(salary) > 80000 are syntactically valid, so mixing them up is a frequent mistake: WHERE filters individual high earners before averaging, while HAVING evaluates the department average after grouping."
};

export default detail;
