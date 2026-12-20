import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-236",
  "description": "Return student_id and first_name for students majoring in either 'Computer Science' or 'Mathematics' by combining two queries with UNION.",
  "requiredColumns": [
    "student_id",
    "first_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Math and CS Students Union\n-- Database: Academic University | Target Table(s): students\n-- Required Output Columns: student_id, first_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT student_id, first_name FROM students WHERE major = 'Computer Science' UNION SELECT student_id, first_name FROM students WHERE major = 'Mathematics';",
  "hint": "Combine two filtered SELECT queries on students for Computer Science and Mathematics using UNION.",
  "explanation": "Joining two separate SELECT queries—one filtered to 'Computer Science' and one to 'Mathematics'—with UNION merges both STEM cohorts into one result set while guaranteeing uniqueness. Both SELECT statements must match in column count and order (student_id, first_name). In a single-table query like this, WHERE major IN ('Computer Science', 'Mathematics') is a shorter equivalent alternative."
};

export default detail;
