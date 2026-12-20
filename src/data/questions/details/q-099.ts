import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-099",
  "description": "Display student full name, course title, and letter_grade.",
  "requiredColumns": [
    "student_name",
    "course_title",
    "letter_grade"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Student Course Enrollments with Grades\n-- Database: Academic University | Target Table(s): courses, students, enrollments\n-- Required Output Columns: student_name, course_title, letter_grade\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT s.first_name || ' ' || s.last_name AS student_name, c.title AS course_title, e.letter_grade FROM enrollments e INNER JOIN students s ON e.student_id = s.student_id INNER JOIN courses c ON e.course_id = c.course_id;",
  "hint": "Join enrollments with students and courses on their ID columns and concatenate student first and last names.",
  "explanation": "Joining the enrollments junction table to students on student_id and to courses on course_id assembles readable transcript records from normalized academic tables. SQLite string concatenation via || merges first_name and last_name into student_name, while aliasing c.title clarifies the course title column. Forgetting one of the foreign-key join predicates produces cross-product rows pairing every student with every course."
};

export default detail;
