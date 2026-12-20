import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-309",
  "description": "Calculate the percentage of all subscriptions with status 'churned', rounded to 2 decimal places as churn_rate_pct.",
  "requiredColumns": [
    "churn_rate_pct"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: SaaS Subscription Churn Rate Percentage\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): subscriptions\n-- Required Output Columns: churn_rate_pct\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT ROUND((SUM(CASE WHEN status = 'churned' THEN 1.0 ELSE 0.0 END) / COUNT(*)) * 100, 2) AS churn_rate_pct FROM subscriptions;",
  "hint": "Count churned subscriptions conditionally as a float, divide by total subscriptions, and multiply by 100.",
  "explanation": "This query uses conditional aggregation with CASE WHEN status = 'churned' THEN 1.0 ELSE 0.0 END inside SUM() divided by COUNT(*) to calculate the share of churned subscriptions across the table. Using float literals (1.0 and 0.0) prevents integer division from zeroing out fractional rates in SQLite before ROUND(..., 2) runs. Alternatively, a filtered subquery numerator works, though a single-pass conditional SUM or AVG(CASE...) is cleaner and faster."
};

export default detail;
