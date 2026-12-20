import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-324",
  "description": "Swap adjacent student IDs: pair each odd student_id with student_id + 1 and each even student_id with student_id - 1. Return original student_id as id and the swapped value as student_id, ordered by id.",
  "requiredColumns": [
    "id",
    "student_id"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Exchange Seats Puzzle\n-- Database: Academic University | Target Table(s): students\n-- Required Output Columns: id, student_id\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT student_id AS id, CASE WHEN student_id % 2 = 1 THEN student_id + 1 ELSE student_id - 1 END AS student_id FROM students ORDER BY id;",
  "hint": "Use a CASE expression with modulo parity on student_id to increment odd IDs and decrement even IDs.",
  "explanation": "Using modulo parity (student_id % 2 = 1) inside a CASE expression separates odd and even IDs, shifting odd student_id values up by 1 and even values down by 1 while keeping the original student_id aliased as id. Ordering by id preserves the original sequence for clear side-by-side inspection. Note that in datasets where the maximum odd ID has no even partner, swapping requires an extra COALESCE or window LEAD check, whereas this schema assumes paired IDs."
};

export default detail;
