import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-349",
  "description": "For each acquisition channel (utm_source), include all registered users and match active paid subscriptions (status 'active' with monthly_price > 0) to calculate distinct total_users, distinct paid_users, active_mrr (sum of active paid monthly_price, or 0), and paid_conversion_pct (percentage of total_users who are paid_users, rounded to 2 decimal places). Order by active_mrr descending and utm_source ascending.",
  "requiredColumns": [
    "utm_source",
    "total_users",
    "paid_users",
    "active_mrr",
    "paid_conversion_pct"
  ],
  "orderMatters": true,
  "orderBy": [
    "active_mrr",
    "utm_source"
  ],
  "starterQuery": "-- Revenue Ops SQL: Channel MRR & Conversion Efficiency\nSELECT u.utm_source\nFROM users u\nLEFT JOIN subscriptions s ON u.user_id = s.user_id;",
  "solutionQuery": "SELECT\n  u.utm_source,\n  COUNT(DISTINCT u.user_id) AS total_users,\n  COUNT(DISTINCT s.user_id) AS paid_users,\n  COALESCE(SUM(s.monthly_price), 0) AS active_mrr,\n  ROUND(COUNT(DISTINCT s.user_id) * 100.0 / COUNT(DISTINCT u.user_id), 2) AS paid_conversion_pct\nFROM users u\nLEFT JOIN subscriptions s\n  ON u.user_id = s.user_id\n  AND s.status = 'active'\n  AND s.monthly_price > 0\nGROUP BY u.utm_source\nORDER BY active_mrr DESC, u.utm_source ASC;",
  "hint": "LEFT JOIN users to subscriptions while keeping the active and positive-price conditions in the ON clause so non-converting channels are preserved.",
  "explanation": "Using a LEFT JOIN from users to subscriptions preserves all acquisition channels, while placing s.status = 'active' AND s.monthly_price > 0 inside the ON clause restricts matched rows to active paid subscriptions without dropping free or churned users. COALESCE(SUM(s.monthly_price), 0) turns unmatched channel totals into 0, and COUNT(DISTINCT s.user_id) divided by COUNT(DISTINCT u.user_id) computes paid_conversion_pct. Putting the subscription filters in WHERE is a common error that turns the outer join into an inner join and hides 0% channels.",
  "scenario": "Revenue Operations wants to evaluate marketing efficiency across acquisition channels (utm_source) by comparing total signups, active paying subscribers, and active Monthly Recurring Revenue (MRR)."
};

export default detail;
