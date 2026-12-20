import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-260",
  "description": "Count events per user_id as event_count and rank users by total events descending without gaps on ties as activity_rank. Return user_id, event_count, and activity_rank, ordered by activity_rank.",
  "requiredColumns": [
    "user_id",
    "event_count",
    "activity_rank"
  ],
  "orderMatters": true,
  "orderBy": [
    "activity_rank"
  ],
  "starterQuery": "-- Problem: Rank Users by Telemetry Event Count\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): users, events\n-- Required Output Columns: user_id, event_count, activity_rank\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH UserCounts AS (SELECT user_id, COUNT(*) AS event_count FROM events GROUP BY user_id) SELECT user_id, event_count, DENSE_RANK() OVER (ORDER BY event_count DESC) AS activity_rank FROM UserCounts ORDER BY activity_rank;",
  "hint": "Aggregate event counts per user_id in a CTE first, then apply a gapless window ranking function in the outer query.",
  "explanation": "First, a CTE aggregates total telemetry rows per user_id using GROUP BY and COUNT(*). In the outer query, DENSE_RANK() OVER (ORDER BY event_count DESC) assigns gapless ranks so tied users share a rank and the next tier increments by 1. A frequent mistake is using RANK() instead of DENSE_RANK(), which leaves gaps after ties, or trying to aggregate and rank in a single unnested expression without clear ordering."
};

export default detail;
