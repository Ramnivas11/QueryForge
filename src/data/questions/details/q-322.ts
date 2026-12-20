import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-322",
  "description": "Find student IDs who have enrollments and received 'A' on every single one of their enrollments.",
  "requiredColumns": [
    "student_id"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Students with All A Grades\n-- Database: Academic University | Target Table(s): enrollments\n-- Required Output Columns: student_id\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT student_id FROM enrollments GROUP BY student_id HAVING COUNT(*) = SUM(CASE WHEN letter_grade = 'A' THEN 1 ELSE 0 END);",
  "hint": "Group enrollments by student_id and verify that total enrollments equal the count of A grades.",
  "explanation": "Grouping the enrollments table by student_id lets HAVING COUNT(*) = SUM(CASE WHEN letter_grade = 'A' THEN 1 ELSE 0 END) confirm that every single enrollment for that student earned an A. Because GROUP BY only outputs students present in enrollments, students with zero enrollments are naturally excluded. A common error is filtering WHERE letter_grade = 'A' before grouping, which drops failing grades and falsely includes students who have only one A alongside lower grades; using NOT EXISTS for non-A grades is a clean alternative."
};

export default detail;
