import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-237",
  "description": "Return course_id and title for courses in department 1 or department 2 by combining two queries with UNION.",
  "requiredColumns": [
    "course_id",
    "title"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Courses with CS or Math Department (UNION)\n-- Database: Academic University | Target Table(s): courses\n-- Required Output Columns: course_id, title\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT course_id, title FROM courses WHERE dept_id = 1 UNION SELECT course_id, title FROM courses WHERE dept_id = 2;",
  "hint": "Combine courses for department 1 and courses for department 2 using UNION.",
  "explanation": "Combining SELECT course_id, title FROM courses WHERE dept_id = 1 and the matching dept_id = 2 query with UNION merges both departments' course lists cleanly without duplicates. UNION enforces identical column counts across branches and applies the first branch's column names to the output. For single-table filters like this, WHERE dept_id IN (1, 2) provides a concise one-pass alternative."
};

export default detail;
