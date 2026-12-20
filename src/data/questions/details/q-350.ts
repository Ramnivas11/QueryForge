import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-350",
  "description": "Find users who hold both a 'Free' plan record and an active paid subscription (status 'active' with monthly_price > 0). Return user_id, email, the active paid plan name as paid_plan_name, and monthly_price ordered by user_id ascending.",
  "requiredColumns": [
    "user_id",
    "email",
    "paid_plan_name",
    "monthly_price"
  ],
  "orderMatters": true,
  "orderBy": [
    "user_id"
  ],
  "starterQuery": "-- Product-Led Growth SQL: Free-to-Paid Upgraders\nSELECT u.user_id, u.email\nFROM users u;",
  "solutionQuery": "SELECT\n  u.user_id,\n  u.email,\n  paid.plan_name AS paid_plan_name,\n  paid.monthly_price\nFROM users u\nJOIN subscriptions paid\n  ON u.user_id = paid.user_id\n  AND paid.status = 'active'\n  AND paid.monthly_price > 0\nWHERE EXISTS (\n  SELECT 1\n  FROM subscriptions free_sub\n  WHERE free_sub.user_id = u.user_id\n    AND free_sub.plan_name = 'Free'\n)\nORDER BY u.user_id ASC;",
  "hint": "Join users to their active paid subscription and verify a prior Free plan record with a correlated EXISTS subquery.",
  "explanation": "Joining users to subscriptions on active paid criteria identifies current paying accounts, while a correlated EXISTS subquery checks whether the same user_id also has a row with plan_name = 'Free'. Using EXISTS avoids multiplying result rows if a user held multiple historical Free records, unlike an unaggregated second join. Alternatively, you could group subscriptions by user_id and use HAVING with conditional counts, though joining afterward is still required to fetch the active plan details.",
  "scenario": "Product-Led Growth (PLG) data scientists want to identify users who started on a Free subscription and also hold an active paid subscription."
};

export default detail;
