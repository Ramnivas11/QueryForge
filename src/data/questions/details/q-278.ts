import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-278",
  "description": "For user_id 1 ordered by event_timestamp ascending, show event_id, event_name, and the subsequent event_name as next_event.",
  "requiredColumns": [
    "event_id",
    "event_name",
    "next_event"
  ],
  "orderMatters": true,
  "starterQuery": "-- Problem: Next Telemetry Event Name (LEAD)\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): events\n-- Required Output Columns: event_id, event_name, next_event\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT event_id, event_name, LEAD(event_name) OVER (ORDER BY event_timestamp) AS next_event FROM events WHERE user_id = 1 ORDER BY event_timestamp;",
  "hint": "Filter to user_id 1 and fetch the following event_name ordered by event_timestamp using a lookahead window function.",
  "explanation": "LEAD(event_name) OVER (ORDER BY event_timestamp) peeks forward one row in user 1's chronological telemetry stream to pair each action with the subsequent event_name. Filtering WHERE user_id = 1 runs before window evaluation so only user 1's events enter the sequence, leaving NULL on the user's final event. Confusing LEAD() with LAG() reverses the transition direction."
};

export default detail;
