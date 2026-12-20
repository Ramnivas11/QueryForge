import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-142",
  "description": "Find user emails for users who have or had an Enterprise subscription using an IN subquery.",
  "requiredColumns": [
    "email"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Users Who Subscribed to Enterprise Plan\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): users, subscriptions\n-- Required Output Columns: email\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT email FROM users WHERE user_id IN (SELECT user_id FROM subscriptions WHERE plan_name = 'Enterprise');",
  "hint": "Use an IN subquery over subscriptions filtered to the Enterprise plan name to match user emails.",
  "explanation": "The IN subquery gathers user_id values from subscriptions where plan_name = 'Enterprise', letting the outer query return each matching user's email once even if they renewed or held multiple Enterprise records. Filtering via IN or EXISTS prevents duplicate rows that an ungrouped inner join between users and subscriptions can introduce. Be sure to select user_id—not subscription_id—inside the subquery so the keys match."
};

export default detail;
