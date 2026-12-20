import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-063",
  "description": "Count the total number of course enrollments recorded.",
  "requiredColumns": [
    "total_enrollments"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Total Enrolled Student Instances\n-- Database: Academic University | Target Table(s): enrollments\n-- Required Output Columns: total_enrollments\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT COUNT(*) AS total_enrollments FROM enrollments;",
  "hint": "Count every row in the enrollments table using COUNT(*).",
  "explanation": "SELECT COUNT(*) AS total_enrollments FROM enrollments counts every enrollment row in the table without requiring a WHERE clause or grouping. Using COUNT(DISTINCT student_id) instead is a common mistake that counts unique students rather than total course enrollments."
};

export default detail;
