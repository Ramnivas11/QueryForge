import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-348",
  "description": "From the events table, pair each event with the next event triggered by the same user chronologically (ordered by event_timestamp ascending) as next_event. Return user_id, event_name, next_event, and event_timestamp only for transitions where a next event exists, ordered by user_id ascending and event_timestamp ascending.",
  "requiredColumns": [
    "user_id",
    "event_name",
    "next_event",
    "event_timestamp"
  ],
  "orderMatters": true,
  "orderBy": [
    "user_id",
    "event_timestamp"
  ],
  "starterQuery": "-- Product Telemetry SQL: User Event Transition Sequence\nWITH EventFlow AS (\n  SELECT user_id, event_name, event_timestamp\n  -- TODO: Capture the immediate next event for each user\n  FROM events\n)\nSELECT * FROM EventFlow;",
  "solutionQuery": "WITH EventFlow AS (\n  SELECT\n    user_id,\n    event_name,\n    LEAD(event_name) OVER (\n      PARTITION BY user_id\n      ORDER BY event_timestamp ASC\n    ) AS next_event,\n    event_timestamp\n  FROM events\n)\nSELECT\n  user_id,\n  event_name,\n  next_event,\n  event_timestamp\nFROM EventFlow\nWHERE next_event IS NOT NULL\nORDER BY user_id ASC, event_timestamp ASC;",
  "hint": "Pair each event with the same user's immediately following event inside a CTE using a lookahead window function, then drop trailing events.",
  "explanation": "Applying LEAD(event_name) OVER (PARTITION BY user_id ORDER BY event_timestamp ASC) inside a CTE fetches the next chronological event name for every row in a user's stream. The outer query filters out each user's final event where next_event IS NULL so only complete state-transition pairs remain. A common mistake is omitting PARTITION BY user_id, which links one user's last action to another user's first action, or using a self-join that duplicates rows when multiple events share timestamps.",
  "scenario": "Product growth analysts want to trace user workflow transitions by pairing each telemetry event with the immediate next event triggered by the same user."
};

export default detail;
