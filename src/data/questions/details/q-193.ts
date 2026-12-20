import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-193",
  "description": "Find sub_id and user_id for subscriptions that have no end_date set.",
  "requiredColumns": [
    "sub_id",
    "user_id"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Ongoing Active Subscriptions End Date\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): subscriptions\n-- Required Output Columns: sub_id, user_id\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT sub_id, user_id FROM subscriptions WHERE end_date IS NULL;",
  "hint": "Filter subscriptions where end_date is null using IS NULL.",
  "explanation": "Ongoing subscriptions without a scheduled cancellation or expiration store NULL in end_date, so WHERE end_date IS NULL isolates active indefinite plans cleanly. Remember never to write end_date = NULL or end_date = '', as neither matches SQL NULL."
};

export default detail;
