import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-016",
  "description": "Retrieve all subscriptions that have a status of 'active'.",
  "requiredColumns": [
    "sub_id",
    "user_id",
    "plan_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Active SaaS Subscriptions\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): subscriptions\n-- Required Output Columns: sub_id, user_id, plan_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT sub_id, user_id, plan_name FROM subscriptions WHERE status = 'active';",
  "hint": "Filter the subscriptions table for rows matching lowercase 'active' status.",
  "explanation": "Filtering WHERE status = 'active' returns sub_id, user_id, and plan_name for ongoing subscriptions while excluding churned or paused rows. Pay close attention to lowercase 'active' in this schema—writing 'Active' fails in SQLite because standard = text comparisons are case-sensitive. Using LOWER(status) = 'active' is a defensive alternative when casing is uncertain."
};

export default detail;
