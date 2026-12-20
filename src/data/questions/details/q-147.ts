import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-147",
  "description": "Use a recursive CTE named numbers to generate numbers from 1 to 5.",
  "requiredColumns": [
    "n"
  ],
  "orderMatters": true,
  "starterQuery": "-- Problem: Recursive Number Series 1 to 5\n-- Database: Corporate HR & Projects | Target Table(s): departments, employees, salaries, projects, employee_projects\n-- Required Output Columns: n\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH RECURSIVE numbers(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM numbers WHERE n < 5) SELECT n FROM numbers;",
  "hint": "Define a WITH RECURSIVE CTE starting with 1 as the anchor member and incrementing by 1 while below 5.",
  "explanation": "A recursive CTE uses WITH RECURSIVE with an anchor query (SELECT 1) combined via UNION ALL with a recursive step that increments n by 1 until the termination condition (WHERE n < 5) stops recursion. Checking WHERE n < 5 rather than <= 5 is critical because the recursive term runs on n = 4 to emit 5 and stops when n = 5. Omitting the termination condition creates an infinite loop, while UNION instead of UNION ALL adds unnecessary deduplication overhead."
};

export default detail;
