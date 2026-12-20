import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-098",
  "description": "List course title, professor name, and department name.",
  "requiredColumns": [
    "title",
    "professor_name",
    "dept_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Courses with Professor and Department\n-- Database: Academic University | Target Table(s): departments, professors, courses\n-- Required Output Columns: title, professor_name, dept_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT c.title, p.name AS professor_name, d.dept_name FROM courses c INNER JOIN professors p ON c.prof_id = p.prof_id INNER JOIN departments d ON c.dept_id = d.dept_id;",
  "hint": "Join courses with professors on prof_id and with departments on dept_id.",
  "explanation": "This star-schema style lookup joins the courses table to two dimension tables—professors via prof_id and departments via dept_id—to replace numeric foreign keys with readable names. Aliasing p.name as professor_name prevents ambiguity if multiple tables share generic name columns. Joining professors to departments directly instead of joining both through courses is a common mistake that links instructors to courses they do not teach."
};

export default detail;
