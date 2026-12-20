import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-194",
  "description": "Return sub_id, plan_name, and renewal_date (the end_date, or 'Ongoing Auto-Renew' when null) from subscriptions.",
  "requiredColumns": [
    "sub_id",
    "plan_name",
    "renewal_date"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Subscription Plan Expiry Display\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): subscriptions\n-- Required Output Columns: sub_id, plan_name, renewal_date\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT sub_id, plan_name, COALESCE(end_date, 'Ongoing Auto-Renew') AS renewal_date FROM subscriptions;",
  "hint": "Use COALESCE() on end_date to substitute the ongoing auto-renew text when end_date is null.",
  "explanation": "COALESCE(end_date, 'Ongoing Auto-Renew') converts NULL end_date entries into human-readable renewal status text while leaving concrete expiration dates intact. Using COALESCE avoids filtering out active auto-renewing subscriptions with WHERE end_date IS NOT NULL. Watch the exact fallback wording and alias it as renewal_date."
};

export default detail;
