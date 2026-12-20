import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-159",
  "description": "Using a CTE UserEvents, count events per user_id, then return user email and event_count for users with at least 3 events.",
  "requiredColumns": [
    "email",
    "event_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: User Event Activity CTE\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): users, events\n-- Required Output Columns: email, event_count\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH UserEvents AS (SELECT user_id, COUNT(*) AS event_count FROM events GROUP BY user_id HAVING COUNT(*) >= 3) SELECT u.email, ue.event_count FROM users u JOIN UserEvents ue ON u.user_id = ue.user_id;",
  "hint": "Count events per user_id in a UserEvents CTE with a minimum threshold of 3, then join to users.",
  "explanation": "Counting rows per user_id inside the UserEvents CTE with HAVING COUNT(*) >= 3 narrows the dataset to active users before joining users to retrieve each user's email. Separating the event aggregation into a CTE keeps the user lookup clean and avoids grouping by user attributes. Watch out for using strictly > 3 instead of >= 3."
};

export default detail;
