import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-124",
  "description": "Find SaaS users who have logged zero event records.",
  "requiredColumns": [
    "user_id",
    "email"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Users with No Telemetry Events\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): users, events\n-- Required Output Columns: user_id, email\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT u.user_id, u.email FROM users u LEFT JOIN events e ON u.user_id = e.user_id WHERE e.event_id IS NULL;",
  "hint": "Left join users to events and filter for rows with no matching event ID.",
  "explanation": "Pairing users with events through a LEFT JOIN and filtering WHERE e.event_id IS NULL finds registered users who have logged zero telemetry events. Checking e.event_id IS NULL ensures you only catch completely inactive accounts rather than events missing optional properties. Using NOT IN without excluding NULLs or mistakenly writing an INNER JOIN are common errors to avoid."
};

export default detail;
