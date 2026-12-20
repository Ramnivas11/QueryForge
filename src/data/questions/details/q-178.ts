import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-178",
  "description": "Map platform: 'Mobile' if platform IN ('ios', 'android'), else 'Desktop'. Return event_id, platform, and device_category.",
  "requiredColumns": [
    "event_id",
    "platform",
    "device_category"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: User Event Device Type\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): events\n-- Required Output Columns: event_id, platform, device_category\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT event_id, platform, CASE WHEN platform IN ('ios', 'android') THEN 'Mobile' ELSE 'Desktop' END AS device_category FROM events;",
  "hint": "Use an IN list inside a CASE expression to group mobile platforms together and default others to Desktop.",
  "explanation": "Using CASE WHEN platform IN ('ios', 'android') THEN 'Mobile' ELSE 'Desktop' END maps multiple raw client identifiers into two high-level device categories. Grouping values with IN inside WHEN is cleaner and easier to maintain than chaining OR conditions. Be mindful of exact lowercase matching ('ios', 'android'), because SQLite string comparisons are case-sensitive by default."
};

export default detail;
