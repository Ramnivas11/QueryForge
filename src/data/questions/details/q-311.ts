import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-311",
  "description": "For each utm_source, calculate distinct total_leads and distinct paying_users (users with an active subscription where monthly_price > 0).",
  "requiredColumns": [
    "utm_source",
    "total_leads",
    "paying_users"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Acquisition Leads and Paying Users by Channel\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): users, subscriptions\n-- Required Output Columns: utm_source, total_leads, paying_users\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT u.utm_source, COUNT(DISTINCT u.user_id) AS total_leads, COUNT(DISTINCT s.user_id) AS paying_users FROM users u LEFT JOIN subscriptions s ON u.user_id = s.user_id AND s.status = 'active' AND s.monthly_price > 0 GROUP BY u.utm_source;",
  "hint": "LEFT JOIN users to subscriptions with active and positive-price filters inside the ON clause so non-paying leads stay counted.",
  "explanation": "A LEFT JOIN from users to subscriptions preserves every registered lead per utm_source, while placing s.status = 'active' AND s.monthly_price > 0 inside the ON clause limits matched rows strictly to paying subscriptions. Counting DISTINCT u.user_id yields total_leads and counting DISTINCT s.user_id yields paying_users because SQL ignores NULLs from unmatched left-join rows. Moving the subscription filters into WHERE is a common mistake that turns the LEFT JOIN into an INNER JOIN and drops non-converting leads."
};

export default detail;
