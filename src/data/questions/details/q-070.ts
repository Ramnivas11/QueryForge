import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-070",
  "description": "Calculate the total Monthly Recurring Revenue (MRR) from all currently active subscriptions.",
  "requiredColumns": [
    "mrr"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Monthly Recurring Revenue (MRR)\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): subscriptions\n-- Required Output Columns: mrr\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT SUM(monthly_price) AS mrr FROM subscriptions WHERE status = 'active';",
  "hint": "Filter subscriptions to lowercase 'active' status and sum monthly_price.",
  "explanation": "Filtering WHERE status = 'active' excludes churned or trial subscriptions before SUM(monthly_price) computes total Monthly Recurring Revenue as mrr. Pay attention to lowercase 'active' in subscriptions, as capitalized 'Active' returns NULL (or zero matches) due to SQLite case sensitivity."
};

export default detail;
