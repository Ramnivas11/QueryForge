import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-160",
  "description": "Using a CTE PaidUsers, find users with an active Pro or Enterprise subscription, and return their email and plan_name.",
  "requiredColumns": [
    "email",
    "plan_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Active Paid Subscribers CTE\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): users, subscriptions\n-- Required Output Columns: email, plan_name\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH PaidUsers AS (SELECT user_id, plan_name FROM subscriptions WHERE status = 'active' AND monthly_price > 0) SELECT u.email, pu.plan_name FROM users u JOIN PaidUsers pu ON u.user_id = pu.user_id;",
  "hint": "Select user_id and plan_name for active positive-price subscriptions inside a PaidUsers CTE, then join with users.",
  "explanation": "Filtering subscriptions where status = 'active' AND monthly_price > 0 inside the PaidUsers CTE isolates paying subscribers (Pro or Enterprise) before joining users to pull each customer's email. Expressing the filter via monthly_price > 0 scales automatically if additional paid tiers are added, whereas filtering solely by plan_name = 'Pro' would miss Enterprise plans. Be careful not to omit the active status check, which would include churned or cancelled subscriptions."
};

export default detail;
