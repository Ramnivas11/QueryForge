import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-117",
  "description": "Find students who have zero enrollment records.",
  "requiredColumns": [
    "student_id",
    "first_name",
    "last_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Students Without Any Enrollments\n-- Database: Academic University | Target Table(s): students, enrollments\n-- Required Output Columns: student_id, first_name, last_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT s.student_id, s.first_name, s.last_name FROM students s LEFT JOIN enrollments e ON s.student_id = e.student_id WHERE e.enrollment_id IS NULL;",
  "hint": "Left join students to enrollments and keep students lacking any enrollment record.",
  "explanation": "Joining students to enrollments with a LEFT JOIN followed by WHERE e.enrollment_id IS NULL forms an anti-join that catches students who have zero enrollment rows. Because INNER JOIN discards unmatched students before WHERE runs, switching join types is the most common mistake on anti-join questions. You can also express this cleanly with WHERE NOT EXISTS checking enrollments for s.student_id."
};

export default detail;
