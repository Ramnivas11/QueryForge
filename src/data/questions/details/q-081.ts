import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-081",
  "description": "Count how many students are enrolled under each major.",
  "requiredColumns": [
    "major",
    "student_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Student Count by Major\n-- Database: Academic University | Target Table(s): students\n-- Required Output Columns: major, student_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT major, COUNT(*) AS student_count FROM students GROUP BY major;",
  "hint": "Group the students table by major and count the students in each group.",
  "explanation": "Using GROUP BY major with COUNT(*) aggregates enrollment counts across each academic major in a single table scan. Because major is the grouping key, every distinct major present in students appears once with its corresponding student_count. Note that majors with zero enrolled students in a separate catalog would not appear here because there is only one students table to group; also watch for inconsistent capitalization in text keys if data were unnormalized."
};

export default detail;
