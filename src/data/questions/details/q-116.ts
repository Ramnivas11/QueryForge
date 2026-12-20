import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-116",
  "description": "Find professors who are currently not assigned to teach any courses.",
  "requiredColumns": [
    "name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Professors Without Assigned Courses\n-- Database: Academic University | Target Table(s): professors, courses\n-- Required Output Columns: name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT p.name FROM professors p LEFT JOIN courses c ON p.prof_id = c.prof_id WHERE c.course_id IS NULL;",
  "hint": "Left join professors to courses and isolate rows where the course identifier is null.",
  "explanation": "A LEFT JOIN from professors to courses keeps faculty members who do not teach any class, padding their course columns with NULLs so WHERE c.course_id IS NULL identifies unassigned professors. Choosing c.course_id (the primary key of courses) ensures real courses never look unmatched. Using NOT IN (SELECT prof_id FROM courses) is a risky alternative because a single course with a NULL prof_id would cause the entire query to return empty."
};

export default detail;
