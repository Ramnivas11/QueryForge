import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-231",
  "description": "Combine department IDs with budget > 800000 and the department ID where dept_name is 'Engineering' using UNION.",
  "requiredColumns": [
    "dept_id"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Departments with Budget Greater than 800k or Engineering\n-- Database: Corporate HR & Projects | Target Table(s): departments\n-- Required Output Columns: dept_id\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT dept_id FROM departments WHERE budget > 800000 UNION SELECT dept_id FROM departments WHERE dept_name = 'Engineering';",
  "hint": "Combine the two filtered department SELECT queries with UNION to deduplicate overlapping IDs.",
  "explanation": "Using UNION merges department IDs matching budget > 800000 with the Engineering department ID and automatically deduplicates if Engineering also has a budget above 800,000. A single SELECT with OR (WHERE budget > 800000 OR dept_name = 'Engineering') produces the same distinct set in one scan, whereas UNION demonstrates combining separate rule-based queries cleanly. Switching to UNION ALL would duplicate Engineering if it satisfies both predicates."
};

export default detail;
