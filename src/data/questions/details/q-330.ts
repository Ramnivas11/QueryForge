import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-330",
  "description": "Find users who have triggered at least 2 distinct event types (e.g. login AND create_report).",
  "requiredColumns": [
    "user_id",
    "distinct_events"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Power User Feature Adoption\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): users, events\n-- Required Output Columns: user_id, distinct_events\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT user_id, COUNT(DISTINCT event_name) AS distinct_events FROM events GROUP BY user_id HAVING COUNT(DISTINCT event_name) >= 2;",
  "hint": "Group events by user_id and use HAVING with a distinct count over event_name.",
  "explanation": "Grouping the events table by user_id lets HAVING COUNT(DISTINCT event_name) >= 2 detect users who performed at least two different actions rather than repeating a single event. Returning COUNT(DISTINCT event_name) as distinct_events confirms each user's feature breadth. A common mistake is using COUNT(*) >= 2, which incorrectly qualifies users who simply triggered login twice."
};

export default detail;
