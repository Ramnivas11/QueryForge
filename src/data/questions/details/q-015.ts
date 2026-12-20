import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-015",
  "description": "Select user_id, monthly_price, and status for all Pro plan subscriptions.",
  "requiredColumns": [
    "user_id",
    "monthly_price",
    "status"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Pro Subscription Accounts\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): subscriptions\n-- Required Output Columns: user_id, monthly_price, status\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT user_id, monthly_price, status FROM subscriptions WHERE plan_name = 'Pro';",
  "hint": "Filter subscriptions where plan_name matches 'Pro'.",
  "explanation": "Applying WHERE plan_name = 'Pro' on subscriptions isolates every Pro-tier record regardless of status while selecting user_id, monthly_price, and status. Remember to wrap the text literal 'Pro' in single quotes with matching capitalization. A common error is adding an extra filter like status = 'active' when cancelled or trial Pro records should also be returned."
};

export default detail;
