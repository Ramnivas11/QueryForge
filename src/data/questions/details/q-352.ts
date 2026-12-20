import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-352",
  "description": "For all churned paid subscriptions (status 'churned' and monthly_price > 0), return sub_id, user_id, plan_name, start_date, end_date, and active_days (the integer number of days between start_date and end_date). Order by active_days descending and sub_id ascending.",
  "requiredColumns": [
    "sub_id",
    "user_id",
    "plan_name",
    "start_date",
    "end_date",
    "active_days"
  ],
  "orderMatters": true,
  "orderBy": [
    "active_days",
    "sub_id"
  ],
  "starterQuery": "-- Subscription Retention SQL: Churned Subscription Lifespan\nSELECT sub_id, user_id, plan_name, start_date, end_date\nFROM subscriptions\nWHERE status = 'churned';",
  "solutionQuery": "SELECT\n  sub_id,\n  user_id,\n  plan_name,\n  start_date,\n  end_date,\n  CAST(julianday(end_date) - julianday(start_date) AS INTEGER) AS active_days\nFROM subscriptions\nWHERE status = 'churned'\n  AND monthly_price > 0\nORDER BY active_days DESC, sub_id ASC;",
  "hint": "Filter for churned subscriptions with positive monthly_price and compute elapsed whole days using SQLite's julianday().",
  "explanation": "Filtering WHERE status = 'churned' AND monthly_price > 0 isolates cancelled paid subscriptions, and CAST(julianday(end_date) - julianday(start_date) AS INTEGER) calculates exact active tenure days. Converting ISO dates with julianday() prevents SQLite from coercing date strings into leading year integers during subtraction. Watch out for omitting monthly_price > 0, which would include free-tier churn.",
  "scenario": "Customer Success wants to calculate the exact lifespan in days of every churned paid subscription before cancellation."
};

export default detail;
