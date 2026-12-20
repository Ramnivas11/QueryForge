import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-210",
  "description": "Extract each member's email domain (everything after the '@' sign) as domain and count how many members belong to each domain as member_count.",
  "requiredColumns": [
    "domain",
    "member_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Member Email Domain Grouping\n-- Database: Public Library Network | Target Table(s): members\n-- Required Output Columns: domain, member_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT SUBSTR(email, INSTR(email, '@') + 1) AS domain, COUNT(*) AS member_count FROM members GROUP BY domain;",
  "hint": "Extract each email's domain via INSTR() and SUBSTR(), then group by that derived domain to count members.",
  "explanation": "Combining INSTR(email, '@') + 1 inside SUBSTR(email, ...) slices the substring following '@', and GROUP BY domain counts how many members share each email provider. Note that SQLite permits grouping by a SELECT column alias, whereas in stricter dialects like PostgreSQL you would repeat the SUBSTR expression or wrap it in a CTE. Missing the + 1 offset leaves '@' attached to every domain."
};

export default detail;
