import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-177",
  "description": "Classify plan: 'Enterprise' if monthly_price >= 200, 'SMB' if monthly_price > 0, else 'Free Tier'. Return user_id, monthly_price, and tier_label.",
  "requiredColumns": [
    "user_id",
    "monthly_price",
    "tier_label"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Subscription Revenue Category\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): subscriptions\n-- Required Output Columns: user_id, monthly_price, tier_label\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT user_id, monthly_price, CASE WHEN monthly_price >= 200 THEN 'Enterprise' WHEN monthly_price > 0 THEN 'SMB' ELSE 'Free Tier' END AS tier_label FROM subscriptions;",
  "hint": "Branch on monthly_price from the 200 Enterprise floor down to positive prices above zero.",
  "explanation": "Ordering a searched CASE expression from monthly_price >= 200 down to monthly_price > 0 classifies Enterprise, SMB, and Free Tier subscriptions cleanly in one pass. Placing monthly_price > 0 first is a common mistake because Enterprise plans also satisfy > 0 and would all be labeled SMB. Always include ELSE 'Free Tier' so zero-price rows do not return NULL."
};

export default detail;
