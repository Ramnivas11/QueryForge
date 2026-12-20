import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-187",
  "description": "Find title and course_code for courses that have no assigned professor or whose prof_id has no match in professors.",
  "requiredColumns": [
    "title",
    "course_code"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Courses Without Assigned Professor\n-- Database: Academic University | Target Table(s): professors, courses\n-- Required Output Columns: title, course_code\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, course_code FROM courses WHERE prof_id IS NULL OR prof_id NOT IN (SELECT prof_id FROM professors);",
  "hint": "Match courses where prof_id is either null or absent from the professors table.",
  "explanation": "Combining prof_id IS NULL OR prof_id NOT IN (SELECT prof_id FROM professors) catches both unassigned courses and orphaned foreign-key references pointing to a missing professor. Notice why prof_id IS NULL must be tested separately with OR: if professors.prof_id has no NULLs, NOT IN works for non-null orphans, whereas a LEFT JOIN from courses to professors with WHERE p.prof_id IS NULL handles both cases in a single clean anti-join."
};

export default detail;
