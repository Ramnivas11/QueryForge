import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-134",
  "description": "Find course titles that have at least one enrollment with letter_grade 'C', 'D', or 'F' using EXISTS.",
  "requiredColumns": [
    "title"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Courses with Grade C or Lower\n-- Database: Academic University | Target Table(s): courses, enrollments\n-- Required Output Columns: title\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT c.title FROM courses c WHERE EXISTS (SELECT 1 FROM enrollments e WHERE e.course_id = c.course_id AND e.letter_grade IN ('C', 'D', 'F'));",
  "hint": "Use a correlated EXISTS subquery on enrollments matching course_id and filtering letter_grade for C, D, or F.",
  "explanation": "A correlated EXISTS semi-join tests whether each course has at least one enrollment whose letter_grade falls in ('C', 'D', 'F'), avoiding duplicate course titles when several students earn low grades. Remembering to correlate e.course_id = c.course_id is crucial so the subquery inspects only the current course rather than the entire table. Using INNER JOIN without DISTINCT would repeat course titles multiple times."
};

export default detail;
