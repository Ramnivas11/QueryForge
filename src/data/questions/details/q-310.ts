import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-310",
  "description": "Calculate Average Revenue Per User (total monthly_price from active subscriptions divided by distinct total registered users), rounded to 2 decimal places as arpu.",
  "requiredColumns": [
    "arpu"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Average Revenue per User (ARPU)\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): users, subscriptions\n-- Required Output Columns: arpu\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT ROUND(SUM(monthly_price) / (SELECT COUNT(DISTINCT user_id) FROM users), 2) AS arpu FROM subscriptions WHERE status = 'active';",
  "hint": "Sum monthly_price for active subscriptions in the main query and divide by the total distinct user count from a scalar subquery.",
  "explanation": "Filtering subscriptions to status = 'active' computes total active recurring revenue via SUM(monthly_price), while a scalar subquery counts all distinct registered user_id values from users as the denominator. Putting the denominator in a scalar subquery is crucial because counting users solely from active subscriptions would omit free or churned users and overstate ARPU. Alternatively, you could LEFT JOIN users to active subscriptions and divide SUM(monthly_price) by COUNT(DISTINCT u.user_id)."
};

export default detail;
