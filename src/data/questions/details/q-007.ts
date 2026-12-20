import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-007",
  "description": "List all course codes, course titles, and their credit amounts.",
  "requiredColumns": [
    "course_code",
    "title",
    "credits"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: University Course Directory\n-- Database: Academic University | Target Table(s): courses\n-- Required Output Columns: course_code, title, credits\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT course_code, title, credits FROM courses;",
  "hint": "Project only the three requested columns out of the courses table.",
  "explanation": "Selecting course_code, title, and credits from courses projects the three catalog attributes for every course row without filtering or joining. Explicitly naming columns guarantees the exact column order required by the problem. Always verify column spelling—here course_code uses an underscore and credits is plural."
};

export default detail;
