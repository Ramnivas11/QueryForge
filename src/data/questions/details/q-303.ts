import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-303",
  "description": "Calculate the total professor headcount in department 1 (prof_count) and total Computer Science students (student_count) in a single row.",
  "requiredColumns": [
    "prof_count",
    "student_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Computer Science Faculty and Student Counts\n-- Database: Academic University | Target Table(s): professors, students\n-- Required Output Columns: prof_count, student_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT (SELECT COUNT(*) FROM professors WHERE dept_id = 1) AS prof_count, (SELECT COUNT(*) FROM students WHERE major = 'Computer Science') AS student_count;",
  "hint": "Select two independent scalar subqueries side by side without joining professors and students.",
  "explanation": "Because professors and students share no direct relationship key, placing two independent scalar subqueries in the SELECT list computes prof_count (from professors in dept_id 1) and student_count (Computer Science students) in a single one-row output. Joining those unrelated tables would create a Cartesian product and inflate both counts wildly. Remember to alias each scalar subquery cleanly to match the required output columns."
};

export default detail;
