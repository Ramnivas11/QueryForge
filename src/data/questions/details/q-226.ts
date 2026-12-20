import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-226",
  "description": "Find event_id and event_name for events that occurred on date '2023-05-01'.",
  "requiredColumns": [
    "event_id",
    "event_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Telemetry Events on May 1st 2023\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): events\n-- Required Output Columns: event_id, event_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT event_id, event_name FROM events WHERE date(event_timestamp) = '2023-05-01';",
  "hint": "Extract the calendar date portion of event_timestamp with SQLite's date() function and match '2023-05-01'.",
  "explanation": "Wrapping event_timestamp in SQLite's date() function strips hours, minutes, and seconds so date(event_timestamp) = '2023-05-01' matches all telemetry events logged throughout May 1, 2023. Writing event_timestamp = '2023-05-01' directly is a common mistake that returns zero rows whenever timestamps contain a time component. A half-open range (>= '2023-05-01' AND < '2023-05-02') achieves the same result while preserving index usage."
};

export default detail;
