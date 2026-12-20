import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-277",
  "description": "For user_id 1 ordered by event_timestamp ascending, show event_id, event_name, and the previous event_name as prev_event.",
  "requiredColumns": [
    "event_id",
    "event_name",
    "prev_event"
  ],
  "orderMatters": true,
  "starterQuery": "-- Problem: Previous Telemetry Event Name (LAG)\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): events\n-- Required Output Columns: event_id, event_name, prev_event\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT event_id, event_name, LAG(event_name) OVER (ORDER BY event_timestamp) AS prev_event FROM events WHERE user_id = 1 ORDER BY event_timestamp;",
  "hint": "Filter events to user_id 1 and apply a lookback window offset function ordered by event_timestamp.",
  "explanation": "Filtering WHERE user_id = 1 narrows the event stream to one user before LAG(event_name) OVER (ORDER BY event_timestamp) fetches the previous action in chronological order. Because only one user remains after WHERE filtering, PARTITION BY user_id is optional here, though including it makes the query generalize cleanly across multiple users. Forgetting ORDER BY event_timestamp in the outer query can display transitions out of sequence."
};

export default detail;
