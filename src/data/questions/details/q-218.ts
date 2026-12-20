import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-218",
  "description": "Count the number of students who matriculated in each enrollment_year.",
  "requiredColumns": [
    "enrollment_year",
    "student_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Student Enrollment Year Tally\n-- Database: Academic University | Target Table(s): students\n-- Required Output Columns: enrollment_year, student_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT enrollment_year, COUNT(*) AS student_count FROM students GROUP BY enrollment_year;",
  "hint": "Group the students table by enrollment_year and count rows per year.",
  "explanation": "Using GROUP BY enrollment_year alongside COUNT(*) aggregates total incoming students for each admission year into student_count. Grouping on the integer enrollment_year avoids needing date functions here; a common mistake is omitting GROUP BY or adding first_name to SELECT."
};

export default detail;
