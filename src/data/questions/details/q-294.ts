import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-294",
  "description": "Find users who have held more than 1 subscription record in the database.",
  "requiredColumns": [
    "user_id",
    "sub_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Users with Duplicate Subscription Plans\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): users, subscriptions\n-- Required Output Columns: user_id, sub_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT user_id, COUNT(*) AS sub_count FROM subscriptions GROUP BY user_id HAVING COUNT(*) > 1;",
  "hint": "Group subscriptions by user_id and filter for users having more than one subscription row.",
  "explanation": "Grouping subscriptions by user_id with HAVING COUNT(*) > 1 identifies accounts that hold multiple subscription records (such as plan upgrades, downgrades, or renewals). Counting rows directly in subscriptions avoids unnecessary joins with users when only user_id and sub_count are needed. Using COUNT(DISTINCT plan_name) instead of COUNT(*) would miss users who churned and resubscribed to the same plan."
};

export default detail;
