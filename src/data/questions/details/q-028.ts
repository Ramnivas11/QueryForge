import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-028",
  "description": "Select enrollment_id, student_id, and letter_grade for enrollments with letter_grade 'A' or 'B'.",
  "requiredColumns": [
    "enrollment_id",
    "student_id",
    "letter_grade"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Students with Grade A or B\n-- Database: Academic University | Target Table(s): enrollments\n-- Required Output Columns: enrollment_id, student_id, letter_grade\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT enrollment_id, student_id, letter_grade FROM enrollments WHERE letter_grade IN ('A', 'B');",
  "hint": "Use the IN operator on letter_grade to match 'A' or 'B'.",
  "explanation": "WHERE letter_grade IN ('A', 'B') concisely checks membership in the target grade list while returning enrollment_id, student_id, and letter_grade. Using letter_grade = 'A' OR letter_grade = 'B' is equivalent, whereas letter_grade = 'A' AND letter_grade = 'B' is impossible for a single enrollment row."
};

export default detail;
