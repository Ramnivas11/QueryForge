import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-360",
  "description": "Include every professor (even those teaching zero courses) and calculate distinct courses_taught and total_enrollments across their courses. Return name as professor_name, courses_taught, and total_enrollments ordered by total_enrollments descending and professor_name ascending.",
  "requiredColumns": [
    "professor_name",
    "courses_taught",
    "total_enrollments"
  ],
  "orderMatters": true,
  "orderBy": [
    "total_enrollments",
    "professor_name"
  ],
  "starterQuery": "-- Faculty Reach SQL: Courses & Student Enrollments per Professor\nSELECT p.name AS professor_name\nFROM professors p\nLEFT JOIN courses c ON p.prof_id = c.prof_id\nLEFT JOIN enrollments e ON c.course_id = e.course_id;",
  "solutionQuery": "SELECT\n  p.name AS professor_name,\n  COUNT(DISTINCT c.course_id) AS courses_taught,\n  COUNT(e.enrollment_id) AS total_enrollments\nFROM professors p\nLEFT JOIN courses c ON p.prof_id = c.prof_id\nLEFT JOIN enrollments e ON c.course_id = e.course_id\nGROUP BY p.prof_id, p.name\nORDER BY total_enrollments DESC, professor_name ASC;",
  "hint": "Left join professors to courses and enrollments, then count distinct course IDs separately from total enrollment IDs.",
  "explanation": "Chaining LEFT JOIN courses and LEFT JOIN enrollments from professors preserves faculty teaching zero classes, while COUNT(DISTINCT c.course_id) prevents multiple enrolled students per course from inflating courses_taught. Meanwhile, COUNT(e.enrollment_id) counts actual enrollments and returns 0 when unmatched. Using COUNT(c.course_id) without DISTINCT is a common fan-out bug that makes courses_taught equal total_enrollments.",
  "scenario": "Department chairs want to review each professor’s teaching reach by counting how many courses they teach and the total number of student enrollments across those courses."
};

export default detail;
