import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-230",
  "description": "Combine all employees (with affiliation 'Employee') and employees assigned to at least one project (with affiliation 'Project Contributor') using UNION ALL so both labels are kept. Return emp_id, first_name, and affiliation.",
  "requiredColumns": [
    "emp_id",
    "first_name",
    "affiliation"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Employees and Project Contributors (UNION ALL)\n-- Database: Corporate HR & Projects | Target Table(s): employees, employee_projects\n-- Required Output Columns: emp_id, first_name, affiliation\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT emp_id, first_name, 'Employee' AS affiliation FROM employees UNION ALL SELECT emp_id, first_name, 'Project Contributor' FROM employees WHERE emp_id IN (SELECT emp_id FROM employee_projects);",
  "hint": "Use UNION ALL to stack all employees labeled 'Employee' with project-assigned employees labeled 'Project Contributor'.",
  "explanation": "UNION ALL concatenates the results of both SELECT queries without running a deduplication pass, keeping an employee twice if they hold both 'Employee' and 'Project Contributor' affiliations. Although the two literal affiliation strings already differ per row here, UNION ALL avoids an unnecessary sort/distinct step compared to UNION. Remember to match the three column positions and types across both branches."
};

export default detail;
