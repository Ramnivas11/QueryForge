import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-106",
  "description": "List user email, subscription plan_name, and event_name.",
  "requiredColumns": [
    "email",
    "plan_name",
    "event_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: User Events with Subscription Status\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): users, subscriptions, events\n-- Required Output Columns: email, plan_name, event_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT u.email, s.plan_name, e.event_name FROM events e INNER JOIN users u ON e.user_id = u.user_id INNER JOIN subscriptions s ON u.user_id = s.user_id;",
  "hint": "Join events to users on user_id and users to subscriptions on user_id.",
  "explanation": "Joining events with users and subscriptions on user_id connects behavioral telemetry events directly to each user's email and billing plan_name. Be mindful of cardinality: if a user holds more than one subscription record over time, joining directly to subscriptions repeats their events per subscription row unless filtered to a specific status. Using DISTINCT or filtering active subscriptions is a common alternative when one plan per user is expected."
};

export default detail;
