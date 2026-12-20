import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-129",
  "description": "Select department names that have at least one project using an EXISTS clause.",
  "requiredColumns": [
    "dept_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Departments with at Least One Project Assigned\n-- Database: Corporate HR & Projects | Target Table(s): departments, projects\n-- Required Output Columns: dept_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT d.dept_name FROM departments d WHERE EXISTS (SELECT 1 FROM projects p WHERE p.dept_id = d.dept_id);",
  "hint": "Check each department row against projects using a correlated EXISTS semi-join.",
  "explanation": "The correlated EXISTS subquery tests whether at least one row in projects matches the outer department's dept_id, returning TRUE as soon as the first project is found. Unlike an inner join between departments and projects, EXISTS acts as a semi-join and never duplicates department rows when a department owns multiple projects. Forgetting the correlation predicate inside EXISTS is a common mistake that makes the condition true for every department whenever any project exists."
};

export default detail;
