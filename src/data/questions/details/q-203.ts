import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-203",
  "description": "Return course_code and short_prefix, containing the first 2 characters of each course_code.",
  "requiredColumns": [
    "course_code",
    "short_prefix"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Course Code Two-Letter Prefix\n-- Database: Academic University | Target Table(s): courses\n-- Required Output Columns: course_code, short_prefix\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT course_code, SUBSTR(course_code, 1, 2) AS short_prefix FROM courses;",
  "hint": "Slice the first two characters of course_code using SQLite's substring function.",
  "explanation": "SUBSTR(course_code, 1, 2) extracts two characters starting from 1-based index 1 of course_code to isolate the department prefix. Remembering that SQL SUBSTR() uses 1-based indexing (unlike 0-indexed slicing in JavaScript or Python) prevents dropping the first character or returning only one letter. Functions like LEFT() from other SQL dialects do not exist in SQLite."
};

export default detail;
