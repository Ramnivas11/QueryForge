import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-089",
  "description": "Count user signups grouped by their utm_source.",
  "requiredColumns": [
    "utm_source",
    "user_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Signups by UTM Source\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): users\n-- Required Output Columns: utm_source, user_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT utm_source, COUNT(*) AS user_count FROM users GROUP BY utm_source;",
  "hint": "Group the users table by utm_source and count user records per channel.",
  "explanation": "Grouping users by utm_source with COUNT(*) measures signup volume attributed to each marketing acquisition channel. Because COUNT(*) counts rows regardless of nullable columns, even channels with null metadata on other columns remain accurately counted. Watch out for omitting GROUP BY or adding extra non-aggregated user columns like email to SELECT, which breaks the per-channel rollup."
};

export default detail;
